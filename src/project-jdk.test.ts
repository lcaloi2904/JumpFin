import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, symlink, truncate } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { detectProjectJdk, installedJdks, javaVersionFromGradle, javaVersionFromPom, normalizeJavaVersion, projectJavaVersion, runtimeName } from './project-jdk';
import { MAX_SOURCE_BYTES } from './source-access';

test('versions are normalized', () => {
  assert.equal(normalizeJavaVersion('1.8'), 8);
  assert.equal(normalizeJavaVersion('17'), 17);
  assert.equal(normalizeJavaVersion('${x}'), undefined);
  assert.equal(runtimeName(8), 'JavaSE-1.8');
  assert.equal(runtimeName(21), 'JavaSE-21');
});

test('pom: release wins, properties are resolved, comments are ignored', () => {
  assert.equal(javaVersionFromPom('<project><properties><java.version>11</java.version></properties></project>'), 11);
  assert.equal(javaVersionFromPom('<properties><maven.compiler.source>1.8</maven.compiler.source></properties>'), 8);
  assert.equal(javaVersionFromPom('<properties><maven.compiler.release>${jdk.major}</maven.compiler.release><jdk.major>17</jdk.major><java.version>21</java.version></properties>'), 17);
  assert.equal(javaVersionFromPom('<!-- <java.version>8</java.version> --><properties><java.version>21</java.version></properties>'), 21);
  assert.equal(javaVersionFromPom('<project/>'), undefined);
});

test('pom: malformed property references do not prevent version fallback', () => {
  assert.equal(javaVersionFromPom('<properties><maven.compiler.release>${jdk[}</maven.compiler.release><java.version>21</java.version></properties>'), 21);
});

test('gradle: the common ways to say it', () => {
  assert.equal(javaVersionFromGradle("sourceCompatibility = '1.8'"), 8);
  assert.equal(javaVersionFromGradle('java { toolchain { languageVersion = JavaLanguageVersion.of(17) } }'), 17);
  assert.equal(javaVersionFromGradle('sourceCompatibility = JavaVersion.VERSION_11'), 11);
  assert.equal(javaVersionFromGradle('// sourceCompatibility = 8\n'), undefined);
});

test('oversized Maven metadata is ignored in favor of bounded Gradle metadata', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'orcaj-jdk-size-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const workspace = path.join(dir, 'workspace');
  const alias = path.join(dir, 'alias');
  await mkdir(workspace);
  await symlink(workspace, alias, 'junction');
  const pom = path.join(workspace, 'pom.xml');
  await writeFile(pom, '<properties><java.version>21</java.version></properties>');
  await truncate(pom, MAX_SOURCE_BYTES + 1);
  await writeFile(path.join(workspace, 'build.gradle.kts'), 'java { toolchain { languageVersion = JavaLanguageVersion.of(17) } }');
  assert.equal(await projectJavaVersion(alias), 17);
});

test('a build file link cannot select a JDK from metadata outside the workspace', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'orcaj-jdk-link-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const workspace = path.join(dir, 'workspace');
  const outside = path.join(dir, 'pom.xml');
  await mkdir(workspace);
  await writeFile(outside, '<properties><java.version>21</java.version></properties>');
  try { await symlink(outside, path.join(workspace, 'pom.xml'), 'file'); }
  catch (error) {
    if (process.platform !== 'win32' || !(error instanceof Error) || !('code' in error) || error.code !== 'EPERM') throw error;
    t.skip('File symbolic links are not permitted');
    return;
  }
  const jdk = { home: path.join(dir, 'jdk-21'), major: 21 };
  assert.equal(await detectProjectJdk(workspace, [jdk]), undefined);
});

test('finds the installed JDK that matches the project', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'orcaj-jdk-'));
  try {
    const exe = process.platform === 'win32' ? 'java.exe' : 'java';
    for (const [name, version] of [['jdk-8', '1.8.0_402'], ['jdk-17', '17.0.9']]) {
      await mkdir(path.join(dir, 'jdks', name, 'bin'), { recursive: true });
      await writeFile(path.join(dir, 'jdks', name, 'bin', exe), '');
      await writeFile(path.join(dir, 'jdks', name, 'release'), `JAVA_VERSION="${version}"\n`);
    }
    await mkdir(path.join(dir, 'not-a-jdk', 'x'), { recursive: true });
    const jdks = await installedJdks([path.join(dir, 'jdks'), path.join(dir, 'not-a-jdk')], []);
    assert.deepEqual(jdks.map((jdk) => jdk.major).sort((a, b) => a - b), [8, 17]);
    await mkdir(path.join(dir, 'project'));
    await writeFile(path.join(dir, 'project', 'pom.xml'), '<properties><java.version>1.8</java.version></properties>');
    assert.equal((await detectProjectJdk(path.join(dir, 'project'), jdks))?.major, 8);
    await writeFile(path.join(dir, 'project', 'pom.xml'), '<properties><java.version>11</java.version></properties>');
    assert.equal(await detectProjectJdk(path.join(dir, 'project'), jdks), undefined);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
