import test from 'node:test';
import assert from 'node:assert/strict';
import { joinPaths, parseEndpoints } from './endpoints';

const controller = `package demo;

// @GetMapping("/commented")
@RestController
@RequestMapping("/api/orders")
public class OrderController {
  /* @DeleteMapping("/block") */
  @GetMapping("/{id}")
  public Order find(@PathVariable Long id) { return null; }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Order create(@RequestBody Order order) { return order; }

  @RequestMapping(value = {"/a", "/b"}, method = {RequestMethod.PUT, RequestMethod.PATCH})
  public void change() {}

  @GetMapping(path = "/search", produces = "application/json")
  public java.util.List<Order> search(@RequestParam("q") String q) { return null; }

  @DeleteMapping(Paths.ITEM)
  void remove() {}
}
`;

test('reads mappings, joins the class prefix and ignores comments', () => {
  const found = parseEndpoints(controller).map((item) => `${item.method} ${item.path} ${item.className}#${item.methodName}`);
  assert.deepEqual([...found].sort(), [
    'DELETE /api/orders/{Paths.ITEM} OrderController#remove',
    'GET /api/orders/search OrderController#search',
    'GET /api/orders/{id} OrderController#find',
    'PATCH /api/orders/a OrderController#change',
    'PATCH /api/orders/b OrderController#change',
    'POST /api/orders OrderController#create',
    'PUT /api/orders/a OrderController#change',
    'PUT /api/orders/b OrderController#change'
  ]);
});

test('positions point at the method name', () => {
  const [first] = parseEndpoints(controller);
  const line = controller.split('\n')[first.line];
  assert.equal(line.slice(first.character, first.character + first.methodName.length), 'find');
});

test('a controller without a class prefix and a method-level only mapping', () => {
  const found = parseEndpoints('@RestController\nclass Ping {\n  @GetMapping("/ping")\n  String ping() { return "pong"; }\n}\n');
  assert.deepEqual(found.map((item) => `${item.method} ${item.path}`), ['GET /ping']);
});

test('joinPaths normalizes slashes', () => {
  assert.equal(joinPaths('api/', '/x/'), '/api/x');
  assert.equal(joinPaths('', ''), '/');
  assert.equal(joinPaths('/a', ''), '/a');
});

test('garbage and unbalanced input does not throw', () => {
  assert.deepEqual(parseEndpoints('@GetMapping('), []);
  assert.deepEqual(parseEndpoints('@GetMapping("/x")'), []);
});

test('ignores mappings in literals and keeps nested class prefixes within their scope', () => {
  const found = parseEndpoints(`
    @RequestMapping("/outer")
    class Outer {
      String demo = """
        @GetMapping("/fake")
        void fake() {}
        }
        """;

      @RequestMapping("/inner")
      class Inner {
        @GetMapping("/one")
        void one() {}
      }
      @GetMapping("/two")
      void two() {}
    }
  `);
  assert.deepEqual(found.map(({ path, className, methodName }) => [path, className, methodName]), [
    ['/inner/one', 'Inner', 'one'],
    ['/outer/two', 'Outer', 'two']
  ]);
});

test('bounds combinatorial expansion of prefixes, paths and verbs per source file', () => {
  const prefixes = Array.from({ length: 200 }, (_, i) => `"/base${i}"`).join(',');
  const routes = Array.from({ length: 200 }, (_, i) => `"/path${i}"`).join(',');
  const found = parseEndpoints(`
    @RequestMapping({${prefixes}})
    class Huge {
      @RequestMapping(path = {${routes}}, method = {RequestMethod.GET, RequestMethod.POST})
      void handle() {}
    }
  `);
  assert.equal(found[0].path, '/base0/path0');
  assert.ok(found.length <= 4096);
  assert.ok(found.some(({ method }) => method === 'POST'));
});

test('limits retained text when long paths multiply across mappings', () => {
  const prefix = `/${'a'.repeat(4096)}`;
  const routes = Array.from({ length: 300 }, (_, i) => `"/path${i}"`).join(',');
  const found = parseEndpoints(`
    @RequestMapping("${prefix}")
    class Huge {
      @GetMapping({${routes}})
      void handle() {}
    }
  `);
  assert.equal(found[0].path, `${prefix}/path0`);
  assert.ok(found.length < 300);
  assert.ok(found.reduce((size, endpoint) => size + endpoint.path.length, 0) <= 1024 * 1024);
});
