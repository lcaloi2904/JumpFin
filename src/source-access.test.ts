import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, realpath, rm, symlink, truncate, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { MAX_SOURCE_BYTES, readSource, sourceRoots } from './source-access';

test('source access only reads bounded regular files within canonical roots', async (t) => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'source-access-test-')));
  t.after(() => rm(root, { recursive: true, force: true }));
  const allowed = path.join(root, 'workspace');
  const outside = path.join(root, 'workspace-other');
  await mkdir(allowed);
  await mkdir(outside);
  const file = path.join(allowed, 'valid.ts');
  const other = path.join(outside, 'other.ts');
  const text = 'café';
  await writeFile(file, text);
  await writeFile(other, 'not in the workspace');
  await symlink(outside, path.join(allowed, 'external'), 'junction');
  await symlink(allowed, path.join(allowed, 'internal'), 'junction');

  assert.equal(await readSource(file, [allowed], Buffer.byteLength(text)), text);
  assert.equal(await readSource(path.join(allowed, 'internal', 'valid.ts'), [allowed]), text);
  await assert.rejects(readSource(file, [allowed], text.length), /byte limit/);
  await assert.rejects(readSource(other, [allowed]), /outside the allowed roots/);
  await assert.rejects(readSource(path.join(allowed, 'external', 'other.ts'), [allowed]), /outside the allowed roots/);
  await assert.rejects(readSource(allowed, [allowed]), /not a regular file/);
  await truncate(file, MAX_SOURCE_BYTES + 1);
  await assert.rejects(readSource(file, [allowed]), /byte limit/);
  await truncate(file, 0);
  assert.equal(await readSource(file, [allowed], 0), '');
});

test('source roots include JDK and hoisted dependency installs, not redirected node_modules or surrounding folders', async (t) => {
  const root = await realpath(await mkdtemp(path.join(tmpdir(), 'dependency-source-test-')));
  t.after(() => rm(root, { recursive: true, force: true }));
  const monorepo = path.join(root, 'mono');
  const packages = path.join(monorepo, 'packages');
  const workspace = path.join(packages, 'app');
  const workspaceAlias = path.join(root, 'workspace-alias');
  const localModules = path.join(workspace, 'node_modules');
  const modules = path.join(monorepo, 'node_modules');
  const redirected = path.join(root, 'redirected');
  const jdk = path.join(root, 'jdk');
  const gradleHome = path.join(root, 'gradle-home');
  const gradle = path.join(gradleHome, 'caches', 'modules-2', 'files-2.1');
  const mavenHome = path.join(root, 'maven-home');
  const maven = path.join(mavenHome, 'repository');
  for (const dir of [localModules, modules, redirected, path.join(jdk, 'bin'), gradle, maven]) await mkdir(dir, { recursive: true });
  await symlink(workspace, workspaceAlias, 'junction');
  await symlink(redirected, path.join(packages, 'node_modules'), 'junction');
  await writeFile(path.join(monorepo, 'pnpm-workspace.yaml'), 'packages: ["packages/*"]');
  await writeFile(path.join(packages, 'package.json'), '{}');
  const java = path.join(jdk, 'bin', process.platform === 'win32' ? 'java.exe' : 'java');
  await writeFile(java, 'test launcher');
  await writeFile(path.join(jdk, 'release'), 'JAVA_VERSION="25"');

  const previousGradleHome = process.env.GRADLE_USER_HOME;
  const previousMavenHome = process.env.MAVEN_USER_HOME;
  process.env.GRADLE_USER_HOME = gradleHome;
  process.env.MAVEN_USER_HOME = mavenHome;
  t.after(() => {
    if (previousGradleHome === undefined) delete process.env.GRADLE_USER_HOME;
    else process.env.GRADLE_USER_HOME = previousGradleHome;
    if (previousMavenHome === undefined) delete process.env.MAVEN_USER_HOME;
    else process.env.MAVEN_USER_HOME = previousMavenHome;
  });
  const roots = await sourceRoots(workspaceAlias, { java, server: path.join(root, 'jdt'), extraEnv: [] });
  assert.equal(roots[0], workspace);
  for (const dir of [localModules, modules, jdk, gradle, maven]) {
    assert(roots.includes(dir), dir);
    const source = path.join(dir, 'dependency.ts');
    await writeFile(source, 'export {};');
    assert.equal(await readSource(source, roots), 'export {};');
  }
  for (const dir of [root, monorepo, packages, redirected, gradleHome, mavenHome]) {
    const source = path.join(dir, 'not-a-dependency.ts');
    await writeFile(source, 'export {};');
    await assert.rejects(readSource(source, roots), /outside the allowed roots/);
  }
});
