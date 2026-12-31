import { createRequire } from "node:module"; const require = createRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/vscode-jsonrpc/lib/common/is.js
var require_is = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/is.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.stringArray = exports.array = exports.func = exports.error = exports.number = exports.string = exports.boolean = void 0;
    function boolean(value) {
      return value === true || value === false;
    }
    exports.boolean = boolean;
    function string(value) {
      return typeof value === "string" || value instanceof String;
    }
    exports.string = string;
    function number(value) {
      return typeof value === "number" || value instanceof Number;
    }
    exports.number = number;
    function error(value) {
      return value instanceof Error;
    }
    exports.error = error;
    function func(value) {
      return typeof value === "function";
    }
    exports.func = func;
    function array(value) {
      return Array.isArray(value);
    }
    exports.array = array;
    function stringArray(value) {
      return array(value) && value.every((elem) => string(elem));
    }
    exports.stringArray = stringArray;
  }
});

// node_modules/vscode-jsonrpc/lib/common/messages.js
var require_messages = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/messages.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Message = exports.NotificationType9 = exports.NotificationType8 = exports.NotificationType7 = exports.NotificationType6 = exports.NotificationType5 = exports.NotificationType4 = exports.NotificationType3 = exports.NotificationType2 = exports.NotificationType1 = exports.NotificationType0 = exports.NotificationType = exports.RequestType9 = exports.RequestType8 = exports.RequestType7 = exports.RequestType6 = exports.RequestType5 = exports.RequestType4 = exports.RequestType3 = exports.RequestType2 = exports.RequestType1 = exports.RequestType = exports.RequestType0 = exports.AbstractMessageSignature = exports.ParameterStructures = exports.ResponseError = exports.ErrorCodes = void 0;
    var is = require_is();
    var ErrorCodes;
    (function(ErrorCodes2) {
      ErrorCodes2.ParseError = -32700;
      ErrorCodes2.InvalidRequest = -32600;
      ErrorCodes2.MethodNotFound = -32601;
      ErrorCodes2.InvalidParams = -32602;
      ErrorCodes2.InternalError = -32603;
      ErrorCodes2.jsonrpcReservedErrorRangeStart = -32099;
      ErrorCodes2.serverErrorStart = -32099;
      ErrorCodes2.MessageWriteError = -32099;
      ErrorCodes2.MessageReadError = -32098;
      ErrorCodes2.PendingResponseRejected = -32097;
      ErrorCodes2.ConnectionInactive = -32096;
      ErrorCodes2.ServerNotInitialized = -32002;
      ErrorCodes2.UnknownErrorCode = -32001;
      ErrorCodes2.jsonrpcReservedErrorRangeEnd = -32e3;
      ErrorCodes2.serverErrorEnd = -32e3;
    })(ErrorCodes || (exports.ErrorCodes = ErrorCodes = {}));
    var ResponseError = class _ResponseError extends Error {
      constructor(code, message, data) {
        super(message);
        this.code = is.number(code) ? code : ErrorCodes.UnknownErrorCode;
        this.data = data;
        Object.setPrototypeOf(this, _ResponseError.prototype);
      }
      toJson() {
        const result = {
          code: this.code,
          message: this.message
        };
        if (this.data !== void 0) {
          result.data = this.data;
        }
        return result;
      }
    };
    exports.ResponseError = ResponseError;
    var ParameterStructures = class _ParameterStructures {
      constructor(kind) {
        this.kind = kind;
      }
      static is(value) {
        return value === _ParameterStructures.auto || value === _ParameterStructures.byName || value === _ParameterStructures.byPosition;
      }
      toString() {
        return this.kind;
      }
    };
    exports.ParameterStructures = ParameterStructures;
    ParameterStructures.auto = new ParameterStructures("auto");
    ParameterStructures.byPosition = new ParameterStructures("byPosition");
    ParameterStructures.byName = new ParameterStructures("byName");
    var AbstractMessageSignature = class {
      constructor(method, numberOfParams) {
        this.method = method;
        this.numberOfParams = numberOfParams;
      }
      get parameterStructures() {
        return ParameterStructures.auto;
      }
    };
    exports.AbstractMessageSignature = AbstractMessageSignature;
    var RequestType0 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 0);
      }
    };
    exports.RequestType0 = RequestType0;
    var RequestType = class extends AbstractMessageSignature {
      constructor(method, _parameterStructures = ParameterStructures.auto) {
        super(method, 1);
        this._parameterStructures = _parameterStructures;
      }
      get parameterStructures() {
        return this._parameterStructures;
      }
    };
    exports.RequestType = RequestType;
    var RequestType1 = class extends AbstractMessageSignature {
      constructor(method, _parameterStructures = ParameterStructures.auto) {
        super(method, 1);
        this._parameterStructures = _parameterStructures;
      }
      get parameterStructures() {
        return this._parameterStructures;
      }
    };
    exports.RequestType1 = RequestType1;
    var RequestType2 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 2);
      }
    };
    exports.RequestType2 = RequestType2;
    var RequestType3 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 3);
      }
    };
    exports.RequestType3 = RequestType3;
    var RequestType4 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 4);
      }
    };
    exports.RequestType4 = RequestType4;
    var RequestType5 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 5);
      }
    };
    exports.RequestType5 = RequestType5;
    var RequestType6 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 6);
      }
    };
    exports.RequestType6 = RequestType6;
    var RequestType7 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 7);
      }
    };
    exports.RequestType7 = RequestType7;
    var RequestType8 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 8);
      }
    };
    exports.RequestType8 = RequestType8;
    var RequestType9 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 9);
      }
    };
    exports.RequestType9 = RequestType9;
    var NotificationType = class extends AbstractMessageSignature {
      constructor(method, _parameterStructures = ParameterStructures.auto) {
        super(method, 1);
        this._parameterStructures = _parameterStructures;
      }
      get parameterStructures() {
        return this._parameterStructures;
      }
    };
    exports.NotificationType = NotificationType;
    var NotificationType0 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 0);
      }
    };
    exports.NotificationType0 = NotificationType0;
    var NotificationType1 = class extends AbstractMessageSignature {
      constructor(method, _parameterStructures = ParameterStructures.auto) {
        super(method, 1);
        this._parameterStructures = _parameterStructures;
      }
      get parameterStructures() {
        return this._parameterStructures;
      }
    };
    exports.NotificationType1 = NotificationType1;
    var NotificationType2 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 2);
      }
    };
    exports.NotificationType2 = NotificationType2;
    var NotificationType3 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 3);
      }
    };
    exports.NotificationType3 = NotificationType3;
    var NotificationType4 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 4);
      }
    };
    exports.NotificationType4 = NotificationType4;
    var NotificationType5 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 5);
      }
    };
    exports.NotificationType5 = NotificationType5;
    var NotificationType6 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 6);
      }
    };
    exports.NotificationType6 = NotificationType6;
    var NotificationType7 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 7);
      }
    };
    exports.NotificationType7 = NotificationType7;
    var NotificationType8 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 8);
      }
    };
    exports.NotificationType8 = NotificationType8;
    var NotificationType9 = class extends AbstractMessageSignature {
      constructor(method) {
        super(method, 9);
      }
    };
    exports.NotificationType9 = NotificationType9;
    var Message;
    (function(Message2) {
      function isRequest(message) {
        const candidate = message;
        return candidate && is.string(candidate.method) && (is.string(candidate.id) || is.number(candidate.id));
      }
      Message2.isRequest = isRequest;
      function isNotification(message) {
        const candidate = message;
        return candidate && is.string(candidate.method) && message.id === void 0;
      }
      Message2.isNotification = isNotification;
      function isResponse(message) {
        const candidate = message;
        return candidate && (candidate.result !== void 0 || !!candidate.error) && (is.string(candidate.id) || is.number(candidate.id) || candidate.id === null);
      }
      Message2.isResponse = isResponse;
    })(Message || (exports.Message = Message = {}));
  }
});

// node_modules/vscode-jsonrpc/lib/common/linkedMap.js
var require_linkedMap = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/linkedMap.js"(exports) {
    "use strict";
    var _a;
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.LRUCache = exports.LinkedMap = exports.Touch = void 0;
    var Touch;
    (function(Touch2) {
      Touch2.None = 0;
      Touch2.First = 1;
      Touch2.AsOld = Touch2.First;
      Touch2.Last = 2;
      Touch2.AsNew = Touch2.Last;
    })(Touch || (exports.Touch = Touch = {}));
    var LinkedMap = class {
      constructor() {
        this[_a] = "LinkedMap";
        this._map = /* @__PURE__ */ new Map();
        this._head = void 0;
        this._tail = void 0;
        this._size = 0;
        this._state = 0;
      }
      clear() {
        this._map.clear();
        this._head = void 0;
        this._tail = void 0;
        this._size = 0;
        this._state++;
      }
      isEmpty() {
        return !this._head && !this._tail;
      }
      get size() {
        return this._size;
      }
      get first() {
        return this._head?.value;
      }
      get last() {
        return this._tail?.value;
      }
      has(key) {
        return this._map.has(key);
      }
      get(key, touch = Touch.None) {
        const item = this._map.get(key);
        if (!item) {
          return void 0;
        }
        if (touch !== Touch.None) {
          this.touch(item, touch);
        }
        return item.value;
      }
      set(key, value, touch = Touch.None) {
        let item = this._map.get(key);
        if (item) {
          item.value = value;
          if (touch !== Touch.None) {
            this.touch(item, touch);
          }
        } else {
          item = { key, value, next: void 0, previous: void 0 };
          switch (touch) {
            case Touch.None:
              this.addItemLast(item);
              break;
            case Touch.First:
              this.addItemFirst(item);
              break;
            case Touch.Last:
              this.addItemLast(item);
              break;
            default:
              this.addItemLast(item);
              break;
          }
          this._map.set(key, item);
          this._size++;
        }
        return this;
      }
      delete(key) {
        return !!this.remove(key);
      }
      remove(key) {
        const item = this._map.get(key);
        if (!item) {
          return void 0;
        }
        this._map.delete(key);
        this.removeItem(item);
        this._size--;
        return item.value;
      }
      shift() {
        if (!this._head && !this._tail) {
          return void 0;
        }
        if (!this._head || !this._tail) {
          throw new Error("Invalid list");
        }
        const item = this._head;
        this._map.delete(item.key);
        this.removeItem(item);
        this._size--;
        return item.value;
      }
      forEach(callbackfn, thisArg) {
        const state = this._state;
        let current = this._head;
        while (current) {
          if (thisArg) {
            callbackfn.bind(thisArg)(current.value, current.key, this);
          } else {
            callbackfn(current.value, current.key, this);
          }
          if (this._state !== state) {
            throw new Error(`LinkedMap got modified during iteration.`);
          }
          current = current.next;
        }
      }
      keys() {
        const state = this._state;
        let current = this._head;
        const iterator = {
          [Symbol.iterator]: () => {
            return iterator;
          },
          next: () => {
            if (this._state !== state) {
              throw new Error(`LinkedMap got modified during iteration.`);
            }
            if (current) {
              const result = { value: current.key, done: false };
              current = current.next;
              return result;
            } else {
              return { value: void 0, done: true };
            }
          }
        };
        return iterator;
      }
      values() {
        const state = this._state;
        let current = this._head;
        const iterator = {
          [Symbol.iterator]: () => {
            return iterator;
          },
          next: () => {
            if (this._state !== state) {
              throw new Error(`LinkedMap got modified during iteration.`);
            }
            if (current) {
              const result = { value: current.value, done: false };
              current = current.next;
              return result;
            } else {
              return { value: void 0, done: true };
            }
          }
        };
        return iterator;
      }
      entries() {
        const state = this._state;
        let current = this._head;
        const iterator = {
          [Symbol.iterator]: () => {
            return iterator;
          },
          next: () => {
            if (this._state !== state) {
              throw new Error(`LinkedMap got modified during iteration.`);
            }
            if (current) {
              const result = { value: [current.key, current.value], done: false };
              current = current.next;
              return result;
            } else {
              return { value: void 0, done: true };
            }
          }
        };
        return iterator;
      }
      [(_a = Symbol.toStringTag, Symbol.iterator)]() {
        return this.entries();
      }
      trimOld(newSize) {
        if (newSize >= this.size) {
          return;
        }
        if (newSize === 0) {
          this.clear();
          return;
        }
        let current = this._head;
        let currentSize = this.size;
        while (current && currentSize > newSize) {
          this._map.delete(current.key);
          current = current.next;
          currentSize--;
        }
        this._head = current;
        this._size = currentSize;
        if (current) {
          current.previous = void 0;
        }
        this._state++;
      }
      addItemFirst(item) {
        if (!this._head && !this._tail) {
          this._tail = item;
        } else if (!this._head) {
          throw new Error("Invalid list");
        } else {
          item.next = this._head;
          this._head.previous = item;
        }
        this._head = item;
        this._state++;
      }
      addItemLast(item) {
        if (!this._head && !this._tail) {
          this._head = item;
        } else if (!this._tail) {
          throw new Error("Invalid list");
        } else {
          item.previous = this._tail;
          this._tail.next = item;
        }
        this._tail = item;
        this._state++;
      }
      removeItem(item) {
        if (item === this._head && item === this._tail) {
          this._head = void 0;
          this._tail = void 0;
        } else if (item === this._head) {
          if (!item.next) {
            throw new Error("Invalid list");
          }
          item.next.previous = void 0;
          this._head = item.next;
        } else if (item === this._tail) {
          if (!item.previous) {
            throw new Error("Invalid list");
          }
          item.previous.next = void 0;
          this._tail = item.previous;
        } else {
          const next = item.next;
          const previous = item.previous;
          if (!next || !previous) {
            throw new Error("Invalid list");
          }
          next.previous = previous;
          previous.next = next;
        }
        item.next = void 0;
        item.previous = void 0;
        this._state++;
      }
      touch(item, touch) {
        if (!this._head || !this._tail) {
          throw new Error("Invalid list");
        }
        if (touch !== Touch.First && touch !== Touch.Last) {
          return;
        }
        if (touch === Touch.First) {
          if (item === this._head) {
            return;
          }
          const next = item.next;
          const previous = item.previous;
          if (item === this._tail) {
            previous.next = void 0;
            this._tail = previous;
          } else {
            next.previous = previous;
            previous.next = next;
          }
          item.previous = void 0;
          item.next = this._head;
          this._head.previous = item;
          this._head = item;
          this._state++;
        } else if (touch === Touch.Last) {
          if (item === this._tail) {
            return;
          }
          const next = item.next;
          const previous = item.previous;
          if (item === this._head) {
            next.previous = void 0;
            this._head = next;
          } else {
            next.previous = previous;
            previous.next = next;
          }
          item.next = void 0;
          item.previous = this._tail;
          this._tail.next = item;
          this._tail = item;
          this._state++;
        }
      }
      toJSON() {
        const data = [];
        this.forEach((value, key) => {
          data.push([key, value]);
        });
        return data;
      }
      fromJSON(data) {
        this.clear();
        for (const [key, value] of data) {
          this.set(key, value);
        }
      }
    };
    exports.LinkedMap = LinkedMap;
    var LRUCache = class extends LinkedMap {
      constructor(limit, ratio = 1) {
        super();
        this._limit = limit;
        this._ratio = Math.min(Math.max(0, ratio), 1);
      }
      get limit() {
        return this._limit;
      }
      set limit(limit) {
        this._limit = limit;
        this.checkTrim();
      }
      get ratio() {
        return this._ratio;
      }
      set ratio(ratio) {
        this._ratio = Math.min(Math.max(0, ratio), 1);
        this.checkTrim();
      }
      get(key, touch = Touch.AsNew) {
        return super.get(key, touch);
      }
      peek(key) {
        return super.get(key, Touch.None);
      }
      set(key, value) {
        super.set(key, value, Touch.Last);
        this.checkTrim();
        return this;
      }
      checkTrim() {
        if (this.size > this._limit) {
          this.trimOld(Math.round(this._limit * this._ratio));
        }
      }
    };
    exports.LRUCache = LRUCache;
  }
});

// node_modules/vscode-jsonrpc/lib/common/disposable.js
var require_disposable = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/disposable.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Disposable = void 0;
    var Disposable;
    (function(Disposable2) {
      function create(func) {
        return {
          dispose: func
        };
      }
      Disposable2.create = create;
    })(Disposable || (exports.Disposable = Disposable = {}));
  }
});

// node_modules/vscode-jsonrpc/lib/common/ral.js
var require_ral = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/ral.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var _ral;
    function RAL() {
      if (_ral === void 0) {
        throw new Error(`No runtime abstraction layer installed`);
      }
      return _ral;
    }
    (function(RAL2) {
      function install2(ral) {
        if (ral === void 0) {
          throw new Error(`No runtime abstraction layer provided`);
        }
        _ral = ral;
      }
      RAL2.install = install2;
    })(RAL || (RAL = {}));
    exports.default = RAL;
  }
});

// node_modules/vscode-jsonrpc/lib/common/events.js
var require_events = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/events.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Emitter = exports.Event = void 0;
    var ral_1 = require_ral();
    var Event;
    (function(Event2) {
      const _disposable = { dispose() {
      } };
      Event2.None = function() {
        return _disposable;
      };
    })(Event || (exports.Event = Event = {}));
    var CallbackList = class {
      add(callback, context = null, bucket) {
        if (!this._callbacks) {
          this._callbacks = [];
          this._contexts = [];
        }
        this._callbacks.push(callback);
        this._contexts.push(context);
        if (Array.isArray(bucket)) {
          bucket.push({ dispose: () => this.remove(callback, context) });
        }
      }
      remove(callback, context = null) {
        if (!this._callbacks) {
          return;
        }
        let foundCallbackWithDifferentContext = false;
        for (let i = 0, len = this._callbacks.length; i < len; i++) {
          if (this._callbacks[i] === callback) {
            if (this._contexts[i] === context) {
              this._callbacks.splice(i, 1);
              this._contexts.splice(i, 1);
              return;
            } else {
              foundCallbackWithDifferentContext = true;
            }
          }
        }
        if (foundCallbackWithDifferentContext) {
          throw new Error("When adding a listener with a context, you should remove it with the same context");
        }
      }
      invoke(...args) {
        if (!this._callbacks) {
          return [];
        }
        const ret = [], callbacks = this._callbacks.slice(0), contexts = this._contexts.slice(0);
        for (let i = 0, len = callbacks.length; i < len; i++) {
          try {
            ret.push(callbacks[i].apply(contexts[i], args));
          } catch (e) {
            (0, ral_1.default)().console.error(e);
          }
        }
        return ret;
      }
      isEmpty() {
        return !this._callbacks || this._callbacks.length === 0;
      }
      dispose() {
        this._callbacks = void 0;
        this._contexts = void 0;
      }
    };
    var Emitter = class _Emitter {
      constructor(_options) {
        this._options = _options;
      }
      /**
       * For the public to allow to subscribe
       * to events from this Emitter
       */
      get event() {
        if (!this._event) {
          this._event = (listener, thisArgs, disposables) => {
            if (!this._callbacks) {
              this._callbacks = new CallbackList();
            }
            if (this._options && this._options.onFirstListenerAdd && this._callbacks.isEmpty()) {
              this._options.onFirstListenerAdd(this);
            }
            this._callbacks.add(listener, thisArgs);
            const result = {
              dispose: () => {
                if (!this._callbacks) {
                  return;
                }
                this._callbacks.remove(listener, thisArgs);
                result.dispose = _Emitter._noop;
                if (this._options && this._options.onLastListenerRemove && this._callbacks.isEmpty()) {
                  this._options.onLastListenerRemove(this);
                }
              }
            };
            if (Array.isArray(disposables)) {
              disposables.push(result);
            }
            return result;
          };
        }
        return this._event;
      }
      /**
       * To be kept private to fire an event to
       * subscribers
       */
      fire(event) {
        if (this._callbacks) {
          this._callbacks.invoke.call(this._callbacks, event);
        }
      }
      dispose() {
        if (this._callbacks) {
          this._callbacks.dispose();
          this._callbacks = void 0;
        }
      }
    };
    exports.Emitter = Emitter;
    Emitter._noop = function() {
    };
  }
});

// node_modules/vscode-jsonrpc/lib/common/cancellation.js
var require_cancellation = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/cancellation.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.CancellationTokenSource = exports.CancellationToken = void 0;
    var ral_1 = require_ral();
    var Is = require_is();
    var events_1 = require_events();
    var CancellationToken;
    (function(CancellationToken2) {
      CancellationToken2.None = Object.freeze({
        isCancellationRequested: false,
        onCancellationRequested: events_1.Event.None
      });
      CancellationToken2.Cancelled = Object.freeze({
        isCancellationRequested: true,
        onCancellationRequested: events_1.Event.None
      });
      function is(value) {
        const candidate = value;
        return candidate && (candidate === CancellationToken2.None || candidate === CancellationToken2.Cancelled || Is.boolean(candidate.isCancellationRequested) && !!candidate.onCancellationRequested);
      }
      CancellationToken2.is = is;
    })(CancellationToken || (exports.CancellationToken = CancellationToken = {}));
    var shortcutEvent = Object.freeze(function(callback, context) {
      const handle = (0, ral_1.default)().timer.setTimeout(callback.bind(context), 0);
      return { dispose() {
        handle.dispose();
      } };
    });
    var MutableToken = class {
      constructor() {
        this._isCancelled = false;
      }
      cancel() {
        if (!this._isCancelled) {
          this._isCancelled = true;
          if (this._emitter) {
            this._emitter.fire(void 0);
            this.dispose();
          }
        }
      }
      get isCancellationRequested() {
        return this._isCancelled;
      }
      get onCancellationRequested() {
        if (this._isCancelled) {
          return shortcutEvent;
        }
        if (!this._emitter) {
          this._emitter = new events_1.Emitter();
        }
        return this._emitter.event;
      }
      dispose() {
        if (this._emitter) {
          this._emitter.dispose();
          this._emitter = void 0;
        }
      }
    };
    var CancellationTokenSource3 = class {
      get token() {
        if (!this._token) {
          this._token = new MutableToken();
        }
        return this._token;
      }
      cancel() {
        if (!this._token) {
          this._token = CancellationToken.Cancelled;
        } else {
          this._token.cancel();
        }
      }
      dispose() {
        if (!this._token) {
          this._token = CancellationToken.None;
        } else if (this._token instanceof MutableToken) {
          this._token.dispose();
        }
      }
    };
    exports.CancellationTokenSource = CancellationTokenSource3;
  }
});

// node_modules/vscode-jsonrpc/lib/common/sharedArrayCancellation.js
var require_sharedArrayCancellation = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/sharedArrayCancellation.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.SharedArrayReceiverStrategy = exports.SharedArraySenderStrategy = void 0;
    var cancellation_1 = require_cancellation();
    var CancellationState;
    (function(CancellationState2) {
      CancellationState2.Continue = 0;
      CancellationState2.Cancelled = 1;
    })(CancellationState || (CancellationState = {}));
    var SharedArraySenderStrategy = class {
      constructor() {
        this.buffers = /* @__PURE__ */ new Map();
      }
      enableCancellation(request) {
        if (request.id === null) {
          return;
        }
        const buffer = new SharedArrayBuffer(4);
        const data = new Int32Array(buffer, 0, 1);
        data[0] = CancellationState.Continue;
        this.buffers.set(request.id, buffer);
        request.$cancellationData = buffer;
      }
      async sendCancellation(_conn, id) {
        const buffer = this.buffers.get(id);
        if (buffer === void 0) {
          return;
        }
        const data = new Int32Array(buffer, 0, 1);
        Atomics.store(data, 0, CancellationState.Cancelled);
      }
      cleanup(id) {
        this.buffers.delete(id);
      }
      dispose() {
        this.buffers.clear();
      }
    };
    exports.SharedArraySenderStrategy = SharedArraySenderStrategy;
    var SharedArrayBufferCancellationToken = class {
      constructor(buffer) {
        this.data = new Int32Array(buffer, 0, 1);
      }
      get isCancellationRequested() {
        return Atomics.load(this.data, 0) === CancellationState.Cancelled;
      }
      get onCancellationRequested() {
        throw new Error(`Cancellation over SharedArrayBuffer doesn't support cancellation events`);
      }
    };
    var SharedArrayBufferCancellationTokenSource = class {
      constructor(buffer) {
        this.token = new SharedArrayBufferCancellationToken(buffer);
      }
      cancel() {
      }
      dispose() {
      }
    };
    var SharedArrayReceiverStrategy = class {
      constructor() {
        this.kind = "request";
      }
      createCancellationTokenSource(request) {
        const buffer = request.$cancellationData;
        if (buffer === void 0) {
          return new cancellation_1.CancellationTokenSource();
        }
        return new SharedArrayBufferCancellationTokenSource(buffer);
      }
    };
    exports.SharedArrayReceiverStrategy = SharedArrayReceiverStrategy;
  }
});

// node_modules/vscode-jsonrpc/lib/common/semaphore.js
var require_semaphore = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/semaphore.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.Semaphore = void 0;
    var ral_1 = require_ral();
    var Semaphore = class {
      constructor(capacity = 1) {
        if (capacity <= 0) {
          throw new Error("Capacity must be greater than 0");
        }
        this._capacity = capacity;
        this._active = 0;
        this._waiting = [];
      }
      lock(thunk) {
        return new Promise((resolve, reject) => {
          this._waiting.push({ thunk, resolve, reject });
          this.runNext();
        });
      }
      get active() {
        return this._active;
      }
      runNext() {
        if (this._waiting.length === 0 || this._active === this._capacity) {
          return;
        }
        (0, ral_1.default)().timer.setImmediate(() => this.doRunNext());
      }
      doRunNext() {
        if (this._waiting.length === 0 || this._active === this._capacity) {
          return;
        }
        const next = this._waiting.shift();
        this._active++;
        if (this._active > this._capacity) {
          throw new Error(`To many thunks active`);
        }
        try {
          const result = next.thunk();
          if (result instanceof Promise) {
            result.then((value) => {
              this._active--;
              next.resolve(value);
              this.runNext();
            }, (err) => {
              this._active--;
              next.reject(err);
              this.runNext();
            });
          } else {
            this._active--;
            next.resolve(result);
            this.runNext();
          }
        } catch (err) {
          this._active--;
          next.reject(err);
          this.runNext();
        }
      }
    };
    exports.Semaphore = Semaphore;
  }
});

// node_modules/vscode-jsonrpc/lib/common/messageReader.js
var require_messageReader = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/messageReader.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ReadableStreamMessageReader = exports.AbstractMessageReader = exports.MessageReader = void 0;
    var ral_1 = require_ral();
    var Is = require_is();
    var events_1 = require_events();
    var semaphore_1 = require_semaphore();
    var MessageReader;
    (function(MessageReader2) {
      function is(value) {
        let candidate = value;
        return candidate && Is.func(candidate.listen) && Is.func(candidate.dispose) && Is.func(candidate.onError) && Is.func(candidate.onClose) && Is.func(candidate.onPartialMessage);
      }
      MessageReader2.is = is;
    })(MessageReader || (exports.MessageReader = MessageReader = {}));
    var AbstractMessageReader = class {
      constructor() {
        this.errorEmitter = new events_1.Emitter();
        this.closeEmitter = new events_1.Emitter();
        this.partialMessageEmitter = new events_1.Emitter();
      }
      dispose() {
        this.errorEmitter.dispose();
        this.closeEmitter.dispose();
      }
      get onError() {
        return this.errorEmitter.event;
      }
      fireError(error) {
        this.errorEmitter.fire(this.asError(error));
      }
      get onClose() {
        return this.closeEmitter.event;
      }
      fireClose() {
        this.closeEmitter.fire(void 0);
      }
      get onPartialMessage() {
        return this.partialMessageEmitter.event;
      }
      firePartialMessage(info) {
        this.partialMessageEmitter.fire(info);
      }
      asError(error) {
        if (error instanceof Error) {
          return error;
        } else {
          return new Error(`Reader received error. Reason: ${Is.string(error.message) ? error.message : "unknown"}`);
        }
      }
    };
    exports.AbstractMessageReader = AbstractMessageReader;
    var ResolvedMessageReaderOptions;
    (function(ResolvedMessageReaderOptions2) {
      function fromOptions(options) {
        let charset;
        let result;
        let contentDecoder;
        const contentDecoders = /* @__PURE__ */ new Map();
        let contentTypeDecoder;
        const contentTypeDecoders = /* @__PURE__ */ new Map();
        if (options === void 0 || typeof options === "string") {
          charset = options ?? "utf-8";
        } else {
          charset = options.charset ?? "utf-8";
          if (options.contentDecoder !== void 0) {
            contentDecoder = options.contentDecoder;
            contentDecoders.set(contentDecoder.name, contentDecoder);
          }
          if (options.contentDecoders !== void 0) {
            for (const decoder of options.contentDecoders) {
              contentDecoders.set(decoder.name, decoder);
            }
          }
          if (options.contentTypeDecoder !== void 0) {
            contentTypeDecoder = options.contentTypeDecoder;
            contentTypeDecoders.set(contentTypeDecoder.name, contentTypeDecoder);
          }
          if (options.contentTypeDecoders !== void 0) {
            for (const decoder of options.contentTypeDecoders) {
              contentTypeDecoders.set(decoder.name, decoder);
            }
          }
        }
        if (contentTypeDecoder === void 0) {
          contentTypeDecoder = (0, ral_1.default)().applicationJson.decoder;
          contentTypeDecoders.set(contentTypeDecoder.name, contentTypeDecoder);
        }
        return { charset, contentDecoder, contentDecoders, contentTypeDecoder, contentTypeDecoders };
      }
      ResolvedMessageReaderOptions2.fromOptions = fromOptions;
    })(ResolvedMessageReaderOptions || (ResolvedMessageReaderOptions = {}));
    var ReadableStreamMessageReader = class extends AbstractMessageReader {
      constructor(readable, options) {
        super();
        this.readable = readable;
        this.options = ResolvedMessageReaderOptions.fromOptions(options);
        this.buffer = (0, ral_1.default)().messageBuffer.create(this.options.charset);
        this._partialMessageTimeout = 1e4;
        this.nextMessageLength = -1;
        this.messageToken = 0;
        this.readSemaphore = new semaphore_1.Semaphore(1);
      }
      set partialMessageTimeout(timeout) {
        this._partialMessageTimeout = timeout;
      }
      get partialMessageTimeout() {
        return this._partialMessageTimeout;
      }
      listen(callback) {
        this.nextMessageLength = -1;
        this.messageToken = 0;
        this.partialMessageTimer = void 0;
        this.callback = callback;
        const result = this.readable.onData((data) => {
          this.onData(data);
        });
        this.readable.onError((error) => this.fireError(error));
        this.readable.onClose(() => this.fireClose());
        return result;
      }
      onData(data) {
        try {
          this.buffer.append(data);
          while (true) {
            if (this.nextMessageLength === -1) {
              const headers = this.buffer.tryReadHeaders(true);
              if (!headers) {
                return;
              }
              const contentLength = headers.get("content-length");
              if (!contentLength) {
                this.fireError(new Error(`Header must provide a Content-Length property.
${JSON.stringify(Object.fromEntries(headers))}`));
                return;
              }
              const length = parseInt(contentLength);
              if (isNaN(length)) {
                this.fireError(new Error(`Content-Length value must be a number. Got ${contentLength}`));
                return;
              }
              this.nextMessageLength = length;
            }
            const body = this.buffer.tryReadBody(this.nextMessageLength);
            if (body === void 0) {
              this.setPartialMessageTimer();
              return;
            }
            this.clearPartialMessageTimer();
            this.nextMessageLength = -1;
            this.readSemaphore.lock(async () => {
              const bytes = this.options.contentDecoder !== void 0 ? await this.options.contentDecoder.decode(body) : body;
              const message = await this.options.contentTypeDecoder.decode(bytes, this.options);
              this.callback(message);
            }).catch((error) => {
              this.fireError(error);
            });
          }
        } catch (error) {
          this.fireError(error);
        }
      }
      clearPartialMessageTimer() {
        if (this.partialMessageTimer) {
          this.partialMessageTimer.dispose();
          this.partialMessageTimer = void 0;
        }
      }
      setPartialMessageTimer() {
        this.clearPartialMessageTimer();
        if (this._partialMessageTimeout <= 0) {
          return;
        }
        this.partialMessageTimer = (0, ral_1.default)().timer.setTimeout((token, timeout) => {
          this.partialMessageTimer = void 0;
          if (token === this.messageToken) {
            this.firePartialMessage({ messageToken: token, waitingTime: timeout });
            this.setPartialMessageTimer();
          }
        }, this._partialMessageTimeout, this.messageToken, this._partialMessageTimeout);
      }
    };
    exports.ReadableStreamMessageReader = ReadableStreamMessageReader;
  }
});

// node_modules/vscode-jsonrpc/lib/common/messageWriter.js
var require_messageWriter = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/messageWriter.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.WriteableStreamMessageWriter = exports.AbstractMessageWriter = exports.MessageWriter = void 0;
    var ral_1 = require_ral();
    var Is = require_is();
    var semaphore_1 = require_semaphore();
    var events_1 = require_events();
    var ContentLength = "Content-Length: ";
    var CRLF = "\r\n";
    var MessageWriter;
    (function(MessageWriter2) {
      function is(value) {
        let candidate = value;
        return candidate && Is.func(candidate.dispose) && Is.func(candidate.onClose) && Is.func(candidate.onError) && Is.func(candidate.write);
      }
      MessageWriter2.is = is;
    })(MessageWriter || (exports.MessageWriter = MessageWriter = {}));
    var AbstractMessageWriter = class {
      constructor() {
        this.errorEmitter = new events_1.Emitter();
        this.closeEmitter = new events_1.Emitter();
      }
      dispose() {
        this.errorEmitter.dispose();
        this.closeEmitter.dispose();
      }
      get onError() {
        return this.errorEmitter.event;
      }
      fireError(error, message, count) {
        this.errorEmitter.fire([this.asError(error), message, count]);
      }
      get onClose() {
        return this.closeEmitter.event;
      }
      fireClose() {
        this.closeEmitter.fire(void 0);
      }
      asError(error) {
        if (error instanceof Error) {
          return error;
        } else {
          return new Error(`Writer received error. Reason: ${Is.string(error.message) ? error.message : "unknown"}`);
        }
      }
    };
    exports.AbstractMessageWriter = AbstractMessageWriter;
    var ResolvedMessageWriterOptions;
    (function(ResolvedMessageWriterOptions2) {
      function fromOptions(options) {
        if (options === void 0 || typeof options === "string") {
          return { charset: options ?? "utf-8", contentTypeEncoder: (0, ral_1.default)().applicationJson.encoder };
        } else {
          return { charset: options.charset ?? "utf-8", contentEncoder: options.contentEncoder, contentTypeEncoder: options.contentTypeEncoder ?? (0, ral_1.default)().applicationJson.encoder };
        }
      }
      ResolvedMessageWriterOptions2.fromOptions = fromOptions;
    })(ResolvedMessageWriterOptions || (ResolvedMessageWriterOptions = {}));
    var WriteableStreamMessageWriter = class extends AbstractMessageWriter {
      constructor(writable, options) {
        super();
        this.writable = writable;
        this.options = ResolvedMessageWriterOptions.fromOptions(options);
        this.errorCount = 0;
        this.writeSemaphore = new semaphore_1.Semaphore(1);
        this.writable.onError((error) => this.fireError(error));
        this.writable.onClose(() => this.fireClose());
      }
      async write(msg) {
        return this.writeSemaphore.lock(async () => {
          const payload = this.options.contentTypeEncoder.encode(msg, this.options).then((buffer) => {
            if (this.options.contentEncoder !== void 0) {
              return this.options.contentEncoder.encode(buffer);
            } else {
              return buffer;
            }
          });
          return payload.then((buffer) => {
            const headers = [];
            headers.push(ContentLength, buffer.byteLength.toString(), CRLF);
            headers.push(CRLF);
            return this.doWrite(msg, headers, buffer);
          }, (error) => {
            this.fireError(error);
            throw error;
          });
        });
      }
      async doWrite(msg, headers, data) {
        try {
          await this.writable.write(headers.join(""), "ascii");
          return this.writable.write(data);
        } catch (error) {
          this.handleError(error, msg);
          return Promise.reject(error);
        }
      }
      handleError(error, msg) {
        this.errorCount++;
        this.fireError(error, msg, this.errorCount);
      }
      end() {
        this.writable.end();
      }
    };
    exports.WriteableStreamMessageWriter = WriteableStreamMessageWriter;
  }
});

// node_modules/vscode-jsonrpc/lib/common/messageBuffer.js
var require_messageBuffer = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/messageBuffer.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.AbstractMessageBuffer = void 0;
    var CR = 13;
    var LF = 10;
    var CRLF = "\r\n";
    var AbstractMessageBuffer = class {
      constructor(encoding = "utf-8") {
        this._encoding = encoding;
        this._chunks = [];
        this._totalLength = 0;
      }
      get encoding() {
        return this._encoding;
      }
      append(chunk) {
        const toAppend = typeof chunk === "string" ? this.fromString(chunk, this._encoding) : chunk;
        this._chunks.push(toAppend);
        this._totalLength += toAppend.byteLength;
      }
      tryReadHeaders(lowerCaseKeys = false) {
        if (this._chunks.length === 0) {
          return void 0;
        }
        let state = 0;
        let chunkIndex = 0;
        let offset = 0;
        let chunkBytesRead = 0;
        row: while (chunkIndex < this._chunks.length) {
          const chunk = this._chunks[chunkIndex];
          offset = 0;
          column: while (offset < chunk.length) {
            const value = chunk[offset];
            switch (value) {
              case CR:
                switch (state) {
                  case 0:
                    state = 1;
                    break;
                  case 2:
                    state = 3;
                    break;
                  default:
                    state = 0;
                }
                break;
              case LF:
                switch (state) {
                  case 1:
                    state = 2;
                    break;
                  case 3:
                    state = 4;
                    offset++;
                    break row;
                  default:
                    state = 0;
                }
                break;
              default:
                state = 0;
            }
            offset++;
          }
          chunkBytesRead += chunk.byteLength;
          chunkIndex++;
        }
        if (state !== 4) {
          return void 0;
        }
        const buffer = this._read(chunkBytesRead + offset);
        const result = /* @__PURE__ */ new Map();
        const headers = this.toString(buffer, "ascii").split(CRLF);
        if (headers.length < 2) {
          return result;
        }
        for (let i = 0; i < headers.length - 2; i++) {
          const header = headers[i];
          const index = header.indexOf(":");
          if (index === -1) {
            throw new Error(`Message header must separate key and value using ':'
${header}`);
          }
          const key = header.substr(0, index);
          const value = header.substr(index + 1).trim();
          result.set(lowerCaseKeys ? key.toLowerCase() : key, value);
        }
        return result;
      }
      tryReadBody(length) {
        if (this._totalLength < length) {
          return void 0;
        }
        return this._read(length);
      }
      get numberOfBytes() {
        return this._totalLength;
      }
      _read(byteCount) {
        if (byteCount === 0) {
          return this.emptyBuffer();
        }
        if (byteCount > this._totalLength) {
          throw new Error(`Cannot read so many bytes!`);
        }
        if (this._chunks[0].byteLength === byteCount) {
          const chunk = this._chunks[0];
          this._chunks.shift();
          this._totalLength -= byteCount;
          return this.asNative(chunk);
        }
        if (this._chunks[0].byteLength > byteCount) {
          const chunk = this._chunks[0];
          const result2 = this.asNative(chunk, byteCount);
          this._chunks[0] = chunk.slice(byteCount);
          this._totalLength -= byteCount;
          return result2;
        }
        const result = this.allocNative(byteCount);
        let resultOffset = 0;
        let chunkIndex = 0;
        while (byteCount > 0) {
          const chunk = this._chunks[chunkIndex];
          if (chunk.byteLength > byteCount) {
            const chunkPart = chunk.slice(0, byteCount);
            result.set(chunkPart, resultOffset);
            resultOffset += byteCount;
            this._chunks[chunkIndex] = chunk.slice(byteCount);
            this._totalLength -= byteCount;
            byteCount -= byteCount;
          } else {
            result.set(chunk, resultOffset);
            resultOffset += chunk.byteLength;
            this._chunks.shift();
            this._totalLength -= chunk.byteLength;
            byteCount -= chunk.byteLength;
          }
        }
        return result;
      }
    };
    exports.AbstractMessageBuffer = AbstractMessageBuffer;
  }
});

// node_modules/vscode-jsonrpc/lib/common/connection.js
var require_connection = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/connection.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.createMessageConnection = exports.ConnectionOptions = exports.MessageStrategy = exports.CancellationStrategy = exports.CancellationSenderStrategy = exports.CancellationReceiverStrategy = exports.RequestCancellationReceiverStrategy = exports.IdCancellationReceiverStrategy = exports.ConnectionStrategy = exports.ConnectionError = exports.ConnectionErrors = exports.LogTraceNotification = exports.SetTraceNotification = exports.TraceFormat = exports.TraceValues = exports.Trace = exports.NullLogger = exports.ProgressType = exports.ProgressToken = void 0;
    var ral_1 = require_ral();
    var Is = require_is();
    var messages_1 = require_messages();
    var linkedMap_1 = require_linkedMap();
    var events_1 = require_events();
    var cancellation_1 = require_cancellation();
    var CancelNotification;
    (function(CancelNotification2) {
      CancelNotification2.type = new messages_1.NotificationType("$/cancelRequest");
    })(CancelNotification || (CancelNotification = {}));
    var ProgressToken;
    (function(ProgressToken2) {
      function is(value) {
        return typeof value === "string" || typeof value === "number";
      }
      ProgressToken2.is = is;
    })(ProgressToken || (exports.ProgressToken = ProgressToken = {}));
    var ProgressNotification;
    (function(ProgressNotification2) {
      ProgressNotification2.type = new messages_1.NotificationType("$/progress");
    })(ProgressNotification || (ProgressNotification = {}));
    var ProgressType = class {
      constructor() {
      }
    };
    exports.ProgressType = ProgressType;
    var StarRequestHandler;
    (function(StarRequestHandler2) {
      function is(value) {
        return Is.func(value);
      }
      StarRequestHandler2.is = is;
    })(StarRequestHandler || (StarRequestHandler = {}));
    exports.NullLogger = Object.freeze({
      error: () => {
      },
      warn: () => {
      },
      info: () => {
      },
      log: () => {
      }
    });
    var Trace;
    (function(Trace2) {
      Trace2[Trace2["Off"] = 0] = "Off";
      Trace2[Trace2["Messages"] = 1] = "Messages";
      Trace2[Trace2["Compact"] = 2] = "Compact";
      Trace2[Trace2["Verbose"] = 3] = "Verbose";
    })(Trace || (exports.Trace = Trace = {}));
    var TraceValues;
    (function(TraceValues2) {
      TraceValues2.Off = "off";
      TraceValues2.Messages = "messages";
      TraceValues2.Compact = "compact";
      TraceValues2.Verbose = "verbose";
    })(TraceValues || (exports.TraceValues = TraceValues = {}));
    (function(Trace2) {
      function fromString(value) {
        if (!Is.string(value)) {
          return Trace2.Off;
        }
        value = value.toLowerCase();
        switch (value) {
          case "off":
            return Trace2.Off;
          case "messages":
            return Trace2.Messages;
          case "compact":
            return Trace2.Compact;
          case "verbose":
            return Trace2.Verbose;
          default:
            return Trace2.Off;
        }
      }
      Trace2.fromString = fromString;
      function toString(value) {
        switch (value) {
          case Trace2.Off:
            return "off";
          case Trace2.Messages:
            return "messages";
          case Trace2.Compact:
            return "compact";
          case Trace2.Verbose:
            return "verbose";
          default:
            return "off";
        }
      }
      Trace2.toString = toString;
    })(Trace || (exports.Trace = Trace = {}));
    var TraceFormat;
    (function(TraceFormat2) {
      TraceFormat2["Text"] = "text";
      TraceFormat2["JSON"] = "json";
    })(TraceFormat || (exports.TraceFormat = TraceFormat = {}));
    (function(TraceFormat2) {
      function fromString(value) {
        if (!Is.string(value)) {
          return TraceFormat2.Text;
        }
        value = value.toLowerCase();
        if (value === "json") {
          return TraceFormat2.JSON;
        } else {
          return TraceFormat2.Text;
        }
      }
      TraceFormat2.fromString = fromString;
    })(TraceFormat || (exports.TraceFormat = TraceFormat = {}));
    var SetTraceNotification;
    (function(SetTraceNotification2) {
      SetTraceNotification2.type = new messages_1.NotificationType("$/setTrace");
    })(SetTraceNotification || (exports.SetTraceNotification = SetTraceNotification = {}));
    var LogTraceNotification;
    (function(LogTraceNotification2) {
      LogTraceNotification2.type = new messages_1.NotificationType("$/logTrace");
    })(LogTraceNotification || (exports.LogTraceNotification = LogTraceNotification = {}));
    var ConnectionErrors;
    (function(ConnectionErrors2) {
      ConnectionErrors2[ConnectionErrors2["Closed"] = 1] = "Closed";
      ConnectionErrors2[ConnectionErrors2["Disposed"] = 2] = "Disposed";
      ConnectionErrors2[ConnectionErrors2["AlreadyListening"] = 3] = "AlreadyListening";
    })(ConnectionErrors || (exports.ConnectionErrors = ConnectionErrors = {}));
    var ConnectionError = class _ConnectionError extends Error {
      constructor(code, message) {
        super(message);
        this.code = code;
        Object.setPrototypeOf(this, _ConnectionError.prototype);
      }
    };
    exports.ConnectionError = ConnectionError;
    var ConnectionStrategy;
    (function(ConnectionStrategy2) {
      function is(value) {
        const candidate = value;
        return candidate && Is.func(candidate.cancelUndispatched);
      }
      ConnectionStrategy2.is = is;
    })(ConnectionStrategy || (exports.ConnectionStrategy = ConnectionStrategy = {}));
    var IdCancellationReceiverStrategy;
    (function(IdCancellationReceiverStrategy2) {
      function is(value) {
        const candidate = value;
        return candidate && (candidate.kind === void 0 || candidate.kind === "id") && Is.func(candidate.createCancellationTokenSource) && (candidate.dispose === void 0 || Is.func(candidate.dispose));
      }
      IdCancellationReceiverStrategy2.is = is;
    })(IdCancellationReceiverStrategy || (exports.IdCancellationReceiverStrategy = IdCancellationReceiverStrategy = {}));
    var RequestCancellationReceiverStrategy;
    (function(RequestCancellationReceiverStrategy2) {
      function is(value) {
        const candidate = value;
        return candidate && candidate.kind === "request" && Is.func(candidate.createCancellationTokenSource) && (candidate.dispose === void 0 || Is.func(candidate.dispose));
      }
      RequestCancellationReceiverStrategy2.is = is;
    })(RequestCancellationReceiverStrategy || (exports.RequestCancellationReceiverStrategy = RequestCancellationReceiverStrategy = {}));
    var CancellationReceiverStrategy;
    (function(CancellationReceiverStrategy2) {
      CancellationReceiverStrategy2.Message = Object.freeze({
        createCancellationTokenSource(_) {
          return new cancellation_1.CancellationTokenSource();
        }
      });
      function is(value) {
        return IdCancellationReceiverStrategy.is(value) || RequestCancellationReceiverStrategy.is(value);
      }
      CancellationReceiverStrategy2.is = is;
    })(CancellationReceiverStrategy || (exports.CancellationReceiverStrategy = CancellationReceiverStrategy = {}));
    var CancellationSenderStrategy;
    (function(CancellationSenderStrategy2) {
      CancellationSenderStrategy2.Message = Object.freeze({
        sendCancellation(conn, id) {
          return conn.sendNotification(CancelNotification.type, { id });
        },
        cleanup(_) {
        }
      });
      function is(value) {
        const candidate = value;
        return candidate && Is.func(candidate.sendCancellation) && Is.func(candidate.cleanup);
      }
      CancellationSenderStrategy2.is = is;
    })(CancellationSenderStrategy || (exports.CancellationSenderStrategy = CancellationSenderStrategy = {}));
    var CancellationStrategy;
    (function(CancellationStrategy2) {
      CancellationStrategy2.Message = Object.freeze({
        receiver: CancellationReceiverStrategy.Message,
        sender: CancellationSenderStrategy.Message
      });
      function is(value) {
        const candidate = value;
        return candidate && CancellationReceiverStrategy.is(candidate.receiver) && CancellationSenderStrategy.is(candidate.sender);
      }
      CancellationStrategy2.is = is;
    })(CancellationStrategy || (exports.CancellationStrategy = CancellationStrategy = {}));
    var MessageStrategy;
    (function(MessageStrategy2) {
      function is(value) {
        const candidate = value;
        return candidate && Is.func(candidate.handleMessage);
      }
      MessageStrategy2.is = is;
    })(MessageStrategy || (exports.MessageStrategy = MessageStrategy = {}));
    var ConnectionOptions;
    (function(ConnectionOptions2) {
      function is(value) {
        const candidate = value;
        return candidate && (CancellationStrategy.is(candidate.cancellationStrategy) || ConnectionStrategy.is(candidate.connectionStrategy) || MessageStrategy.is(candidate.messageStrategy));
      }
      ConnectionOptions2.is = is;
    })(ConnectionOptions || (exports.ConnectionOptions = ConnectionOptions = {}));
    var ConnectionState;
    (function(ConnectionState2) {
      ConnectionState2[ConnectionState2["New"] = 1] = "New";
      ConnectionState2[ConnectionState2["Listening"] = 2] = "Listening";
      ConnectionState2[ConnectionState2["Closed"] = 3] = "Closed";
      ConnectionState2[ConnectionState2["Disposed"] = 4] = "Disposed";
    })(ConnectionState || (ConnectionState = {}));
    function createMessageConnection3(messageReader, messageWriter, _logger, options) {
      const logger = _logger !== void 0 ? _logger : exports.NullLogger;
      let sequenceNumber = 0;
      let notificationSequenceNumber = 0;
      let unknownResponseSequenceNumber = 0;
      const version = "2.0";
      let starRequestHandler = void 0;
      const requestHandlers = /* @__PURE__ */ new Map();
      let starNotificationHandler = void 0;
      const notificationHandlers = /* @__PURE__ */ new Map();
      const progressHandlers = /* @__PURE__ */ new Map();
      let timer;
      let messageQueue = new linkedMap_1.LinkedMap();
      let responsePromises = /* @__PURE__ */ new Map();
      let knownCanceledRequests = /* @__PURE__ */ new Set();
      let requestTokens = /* @__PURE__ */ new Map();
      let trace = Trace.Off;
      let traceFormat = TraceFormat.Text;
      let tracer;
      let state = ConnectionState.New;
      const errorEmitter = new events_1.Emitter();
      const closeEmitter = new events_1.Emitter();
      const unhandledNotificationEmitter = new events_1.Emitter();
      const unhandledProgressEmitter = new events_1.Emitter();
      const disposeEmitter = new events_1.Emitter();
      const cancellationStrategy = options && options.cancellationStrategy ? options.cancellationStrategy : CancellationStrategy.Message;
      function createRequestQueueKey(id) {
        if (id === null) {
          throw new Error(`Can't send requests with id null since the response can't be correlated.`);
        }
        return "req-" + id.toString();
      }
      function createResponseQueueKey(id) {
        if (id === null) {
          return "res-unknown-" + (++unknownResponseSequenceNumber).toString();
        } else {
          return "res-" + id.toString();
        }
      }
      function createNotificationQueueKey() {
        return "not-" + (++notificationSequenceNumber).toString();
      }
      function addMessageToQueue(queue, message) {
        if (messages_1.Message.isRequest(message)) {
          queue.set(createRequestQueueKey(message.id), message);
        } else if (messages_1.Message.isResponse(message)) {
          queue.set(createResponseQueueKey(message.id), message);
        } else {
          queue.set(createNotificationQueueKey(), message);
        }
      }
      function cancelUndispatched(_message) {
        return void 0;
      }
      function isListening() {
        return state === ConnectionState.Listening;
      }
      function isClosed() {
        return state === ConnectionState.Closed;
      }
      function isDisposed() {
        return state === ConnectionState.Disposed;
      }
      function closeHandler() {
        if (state === ConnectionState.New || state === ConnectionState.Listening) {
          state = ConnectionState.Closed;
          closeEmitter.fire(void 0);
        }
      }
      function readErrorHandler(error) {
        errorEmitter.fire([error, void 0, void 0]);
      }
      function writeErrorHandler(data) {
        errorEmitter.fire(data);
      }
      messageReader.onClose(closeHandler);
      messageReader.onError(readErrorHandler);
      messageWriter.onClose(closeHandler);
      messageWriter.onError(writeErrorHandler);
      function triggerMessageQueue() {
        if (timer || messageQueue.size === 0) {
          return;
        }
        timer = (0, ral_1.default)().timer.setImmediate(() => {
          timer = void 0;
          processMessageQueue();
        });
      }
      function handleMessage(message) {
        if (messages_1.Message.isRequest(message)) {
          handleRequest(message);
        } else if (messages_1.Message.isNotification(message)) {
          handleNotification(message);
        } else if (messages_1.Message.isResponse(message)) {
          handleResponse(message);
        } else {
          handleInvalidMessage(message);
        }
      }
      function processMessageQueue() {
        if (messageQueue.size === 0) {
          return;
        }
        const message = messageQueue.shift();
        try {
          const messageStrategy = options?.messageStrategy;
          if (MessageStrategy.is(messageStrategy)) {
            messageStrategy.handleMessage(message, handleMessage);
          } else {
            handleMessage(message);
          }
        } finally {
          triggerMessageQueue();
        }
      }
      const callback = (message) => {
        try {
          if (messages_1.Message.isNotification(message) && message.method === CancelNotification.type.method) {
            const cancelId = message.params.id;
            const key = createRequestQueueKey(cancelId);
            const toCancel = messageQueue.get(key);
            if (messages_1.Message.isRequest(toCancel)) {
              const strategy = options?.connectionStrategy;
              const response = strategy && strategy.cancelUndispatched ? strategy.cancelUndispatched(toCancel, cancelUndispatched) : cancelUndispatched(toCancel);
              if (response && (response.error !== void 0 || response.result !== void 0)) {
                messageQueue.delete(key);
                requestTokens.delete(cancelId);
                response.id = toCancel.id;
                traceSendingResponse(response, message.method, Date.now());
                messageWriter.write(response).catch(() => logger.error(`Sending response for canceled message failed.`));
                return;
              }
            }
            const cancellationToken = requestTokens.get(cancelId);
            if (cancellationToken !== void 0) {
              cancellationToken.cancel();
              traceReceivedNotification(message);
              return;
            } else {
              knownCanceledRequests.add(cancelId);
            }
          }
          addMessageToQueue(messageQueue, message);
        } finally {
          triggerMessageQueue();
        }
      };
      function handleRequest(requestMessage) {
        if (isDisposed()) {
          return;
        }
        function reply(resultOrError, method, startTime2) {
          const message = {
            jsonrpc: version,
            id: requestMessage.id
          };
          if (resultOrError instanceof messages_1.ResponseError) {
            message.error = resultOrError.toJson();
          } else {
            message.result = resultOrError === void 0 ? null : resultOrError;
          }
          traceSendingResponse(message, method, startTime2);
          messageWriter.write(message).catch(() => logger.error(`Sending response failed.`));
        }
        function replyError(error, method, startTime2) {
          const message = {
            jsonrpc: version,
            id: requestMessage.id,
            error: error.toJson()
          };
          traceSendingResponse(message, method, startTime2);
          messageWriter.write(message).catch(() => logger.error(`Sending response failed.`));
        }
        function replySuccess(result, method, startTime2) {
          if (result === void 0) {
            result = null;
          }
          const message = {
            jsonrpc: version,
            id: requestMessage.id,
            result
          };
          traceSendingResponse(message, method, startTime2);
          messageWriter.write(message).catch(() => logger.error(`Sending response failed.`));
        }
        traceReceivedRequest(requestMessage);
        const element = requestHandlers.get(requestMessage.method);
        let type;
        let requestHandler;
        if (element) {
          type = element.type;
          requestHandler = element.handler;
        }
        const startTime = Date.now();
        if (requestHandler || starRequestHandler) {
          const tokenKey = requestMessage.id ?? String(Date.now());
          const cancellationSource = IdCancellationReceiverStrategy.is(cancellationStrategy.receiver) ? cancellationStrategy.receiver.createCancellationTokenSource(tokenKey) : cancellationStrategy.receiver.createCancellationTokenSource(requestMessage);
          if (requestMessage.id !== null && knownCanceledRequests.has(requestMessage.id)) {
            cancellationSource.cancel();
          }
          if (requestMessage.id !== null) {
            requestTokens.set(tokenKey, cancellationSource);
          }
          try {
            let handlerResult;
            if (requestHandler) {
              if (requestMessage.params === void 0) {
                if (type !== void 0 && type.numberOfParams !== 0) {
                  replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InvalidParams, `Request ${requestMessage.method} defines ${type.numberOfParams} params but received none.`), requestMessage.method, startTime);
                  return;
                }
                handlerResult = requestHandler(cancellationSource.token);
              } else if (Array.isArray(requestMessage.params)) {
                if (type !== void 0 && type.parameterStructures === messages_1.ParameterStructures.byName) {
                  replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InvalidParams, `Request ${requestMessage.method} defines parameters by name but received parameters by position`), requestMessage.method, startTime);
                  return;
                }
                handlerResult = requestHandler(...requestMessage.params, cancellationSource.token);
              } else {
                if (type !== void 0 && type.parameterStructures === messages_1.ParameterStructures.byPosition) {
                  replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InvalidParams, `Request ${requestMessage.method} defines parameters by position but received parameters by name`), requestMessage.method, startTime);
                  return;
                }
                handlerResult = requestHandler(requestMessage.params, cancellationSource.token);
              }
            } else if (starRequestHandler) {
              handlerResult = starRequestHandler(requestMessage.method, requestMessage.params, cancellationSource.token);
            }
            const promise = handlerResult;
            if (!handlerResult) {
              requestTokens.delete(tokenKey);
              replySuccess(handlerResult, requestMessage.method, startTime);
            } else if (promise.then) {
              promise.then((resultOrError) => {
                requestTokens.delete(tokenKey);
                reply(resultOrError, requestMessage.method, startTime);
              }, (error) => {
                requestTokens.delete(tokenKey);
                if (error instanceof messages_1.ResponseError) {
                  replyError(error, requestMessage.method, startTime);
                } else if (error && Is.string(error.message)) {
                  replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InternalError, `Request ${requestMessage.method} failed with message: ${error.message}`), requestMessage.method, startTime);
                } else {
                  replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InternalError, `Request ${requestMessage.method} failed unexpectedly without providing any details.`), requestMessage.method, startTime);
                }
              });
            } else {
              requestTokens.delete(tokenKey);
              reply(handlerResult, requestMessage.method, startTime);
            }
          } catch (error) {
            requestTokens.delete(tokenKey);
            if (error instanceof messages_1.ResponseError) {
              reply(error, requestMessage.method, startTime);
            } else if (error && Is.string(error.message)) {
              replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InternalError, `Request ${requestMessage.method} failed with message: ${error.message}`), requestMessage.method, startTime);
            } else {
              replyError(new messages_1.ResponseError(messages_1.ErrorCodes.InternalError, `Request ${requestMessage.method} failed unexpectedly without providing any details.`), requestMessage.method, startTime);
            }
          }
        } else {
          replyError(new messages_1.ResponseError(messages_1.ErrorCodes.MethodNotFound, `Unhandled method ${requestMessage.method}`), requestMessage.method, startTime);
        }
      }
      function handleResponse(responseMessage) {
        if (isDisposed()) {
          return;
        }
        if (responseMessage.id === null) {
          if (responseMessage.error) {
            logger.error(`Received response message without id: Error is: 
${JSON.stringify(responseMessage.error, void 0, 4)}`);
          } else {
            logger.error(`Received response message without id. No further error information provided.`);
          }
        } else {
          const key = responseMessage.id;
          const responsePromise = responsePromises.get(key);
          traceReceivedResponse(responseMessage, responsePromise);
          if (responsePromise !== void 0) {
            responsePromises.delete(key);
            try {
              if (responseMessage.error) {
                const error = responseMessage.error;
                responsePromise.reject(new messages_1.ResponseError(error.code, error.message, error.data));
              } else if (responseMessage.result !== void 0) {
                responsePromise.resolve(responseMessage.result);
              } else {
                throw new Error("Should never happen.");
              }
            } catch (error) {
              if (error.message) {
                logger.error(`Response handler '${responsePromise.method}' failed with message: ${error.message}`);
              } else {
                logger.error(`Response handler '${responsePromise.method}' failed unexpectedly.`);
              }
            }
          }
        }
      }
      function handleNotification(message) {
        if (isDisposed()) {
          return;
        }
        let type = void 0;
        let notificationHandler;
        if (message.method === CancelNotification.type.method) {
          const cancelId = message.params.id;
          knownCanceledRequests.delete(cancelId);
          traceReceivedNotification(message);
          return;
        } else {
          const element = notificationHandlers.get(message.method);
          if (element) {
            notificationHandler = element.handler;
            type = element.type;
          }
        }
        if (notificationHandler || starNotificationHandler) {
          try {
            traceReceivedNotification(message);
            if (notificationHandler) {
              if (message.params === void 0) {
                if (type !== void 0) {
                  if (type.numberOfParams !== 0 && type.parameterStructures !== messages_1.ParameterStructures.byName) {
                    logger.error(`Notification ${message.method} defines ${type.numberOfParams} params but received none.`);
                  }
                }
                notificationHandler();
              } else if (Array.isArray(message.params)) {
                const params = message.params;
                if (message.method === ProgressNotification.type.method && params.length === 2 && ProgressToken.is(params[0])) {
                  notificationHandler({ token: params[0], value: params[1] });
                } else {
                  if (type !== void 0) {
                    if (type.parameterStructures === messages_1.ParameterStructures.byName) {
                      logger.error(`Notification ${message.method} defines parameters by name but received parameters by position`);
                    }
                    if (type.numberOfParams !== message.params.length) {
                      logger.error(`Notification ${message.method} defines ${type.numberOfParams} params but received ${params.length} arguments`);
                    }
                  }
                  notificationHandler(...params);
                }
              } else {
                if (type !== void 0 && type.parameterStructures === messages_1.ParameterStructures.byPosition) {
                  logger.error(`Notification ${message.method} defines parameters by position but received parameters by name`);
                }
                notificationHandler(message.params);
              }
            } else if (starNotificationHandler) {
              starNotificationHandler(message.method, message.params);
            }
          } catch (error) {
            if (error.message) {
              logger.error(`Notification handler '${message.method}' failed with message: ${error.message}`);
            } else {
              logger.error(`Notification handler '${message.method}' failed unexpectedly.`);
            }
          }
        } else {
          unhandledNotificationEmitter.fire(message);
        }
      }
      function handleInvalidMessage(message) {
        if (!message) {
          logger.error("Received empty message.");
          return;
        }
        logger.error(`Received message which is neither a response nor a notification message:
${JSON.stringify(message, null, 4)}`);
        const responseMessage = message;
        if (Is.string(responseMessage.id) || Is.number(responseMessage.id)) {
          const key = responseMessage.id;
          const responseHandler = responsePromises.get(key);
          if (responseHandler) {
            responseHandler.reject(new Error("The received response has neither a result nor an error property."));
          }
        }
      }
      function stringifyTrace(params) {
        if (params === void 0 || params === null) {
          return void 0;
        }
        switch (trace) {
          case Trace.Verbose:
            return JSON.stringify(params, null, 4);
          case Trace.Compact:
            return JSON.stringify(params);
          default:
            return void 0;
        }
      }
      function traceSendingRequest(message) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if ((trace === Trace.Verbose || trace === Trace.Compact) && message.params) {
            data = `Params: ${stringifyTrace(message.params)}

`;
          }
          tracer.log(`Sending request '${message.method} - (${message.id})'.`, data);
        } else {
          logLSPMessage("send-request", message);
        }
      }
      function traceSendingNotification(message) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if (trace === Trace.Verbose || trace === Trace.Compact) {
            if (message.params) {
              data = `Params: ${stringifyTrace(message.params)}

`;
            } else {
              data = "No parameters provided.\n\n";
            }
          }
          tracer.log(`Sending notification '${message.method}'.`, data);
        } else {
          logLSPMessage("send-notification", message);
        }
      }
      function traceSendingResponse(message, method, startTime) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if (trace === Trace.Verbose || trace === Trace.Compact) {
            if (message.error && message.error.data) {
              data = `Error data: ${stringifyTrace(message.error.data)}

`;
            } else {
              if (message.result) {
                data = `Result: ${stringifyTrace(message.result)}

`;
              } else if (message.error === void 0) {
                data = "No result returned.\n\n";
              }
            }
          }
          tracer.log(`Sending response '${method} - (${message.id})'. Processing request took ${Date.now() - startTime}ms`, data);
        } else {
          logLSPMessage("send-response", message);
        }
      }
      function traceReceivedRequest(message) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if ((trace === Trace.Verbose || trace === Trace.Compact) && message.params) {
            data = `Params: ${stringifyTrace(message.params)}

`;
          }
          tracer.log(`Received request '${message.method} - (${message.id})'.`, data);
        } else {
          logLSPMessage("receive-request", message);
        }
      }
      function traceReceivedNotification(message) {
        if (trace === Trace.Off || !tracer || message.method === LogTraceNotification.type.method) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if (trace === Trace.Verbose || trace === Trace.Compact) {
            if (message.params) {
              data = `Params: ${stringifyTrace(message.params)}

`;
            } else {
              data = "No parameters provided.\n\n";
            }
          }
          tracer.log(`Received notification '${message.method}'.`, data);
        } else {
          logLSPMessage("receive-notification", message);
        }
      }
      function traceReceivedResponse(message, responsePromise) {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        if (traceFormat === TraceFormat.Text) {
          let data = void 0;
          if (trace === Trace.Verbose || trace === Trace.Compact) {
            if (message.error && message.error.data) {
              data = `Error data: ${stringifyTrace(message.error.data)}

`;
            } else {
              if (message.result) {
                data = `Result: ${stringifyTrace(message.result)}

`;
              } else if (message.error === void 0) {
                data = "No result returned.\n\n";
              }
            }
          }
          if (responsePromise) {
            const error = message.error ? ` Request failed: ${message.error.message} (${message.error.code}).` : "";
            tracer.log(`Received response '${responsePromise.method} - (${message.id})' in ${Date.now() - responsePromise.timerStart}ms.${error}`, data);
          } else {
            tracer.log(`Received response ${message.id} without active response promise.`, data);
          }
        } else {
          logLSPMessage("receive-response", message);
        }
      }
      function logLSPMessage(type, message) {
        if (!tracer || trace === Trace.Off) {
          return;
        }
        const lspMessage = {
          isLSPMessage: true,
          type,
          message,
          timestamp: Date.now()
        };
        tracer.log(lspMessage);
      }
      function throwIfClosedOrDisposed() {
        if (isClosed()) {
          throw new ConnectionError(ConnectionErrors.Closed, "Connection is closed.");
        }
        if (isDisposed()) {
          throw new ConnectionError(ConnectionErrors.Disposed, "Connection is disposed.");
        }
      }
      function throwIfListening() {
        if (isListening()) {
          throw new ConnectionError(ConnectionErrors.AlreadyListening, "Connection is already listening");
        }
      }
      function throwIfNotListening() {
        if (!isListening()) {
          throw new Error("Call listen() first.");
        }
      }
      function undefinedToNull(param) {
        if (param === void 0) {
          return null;
        } else {
          return param;
        }
      }
      function nullToUndefined(param) {
        if (param === null) {
          return void 0;
        } else {
          return param;
        }
      }
      function isNamedParam(param) {
        return param !== void 0 && param !== null && !Array.isArray(param) && typeof param === "object";
      }
      function computeSingleParam(parameterStructures, param) {
        switch (parameterStructures) {
          case messages_1.ParameterStructures.auto:
            if (isNamedParam(param)) {
              return nullToUndefined(param);
            } else {
              return [undefinedToNull(param)];
            }
          case messages_1.ParameterStructures.byName:
            if (!isNamedParam(param)) {
              throw new Error(`Received parameters by name but param is not an object literal.`);
            }
            return nullToUndefined(param);
          case messages_1.ParameterStructures.byPosition:
            return [undefinedToNull(param)];
          default:
            throw new Error(`Unknown parameter structure ${parameterStructures.toString()}`);
        }
      }
      function computeMessageParams(type, params) {
        let result;
        const numberOfParams = type.numberOfParams;
        switch (numberOfParams) {
          case 0:
            result = void 0;
            break;
          case 1:
            result = computeSingleParam(type.parameterStructures, params[0]);
            break;
          default:
            result = [];
            for (let i = 0; i < params.length && i < numberOfParams; i++) {
              result.push(undefinedToNull(params[i]));
            }
            if (params.length < numberOfParams) {
              for (let i = params.length; i < numberOfParams; i++) {
                result.push(null);
              }
            }
            break;
        }
        return result;
      }
      const connection = {
        sendNotification: (type, ...args) => {
          throwIfClosedOrDisposed();
          let method;
          let messageParams;
          if (Is.string(type)) {
            method = type;
            const first = args[0];
            let paramStart = 0;
            let parameterStructures = messages_1.ParameterStructures.auto;
            if (messages_1.ParameterStructures.is(first)) {
              paramStart = 1;
              parameterStructures = first;
            }
            let paramEnd = args.length;
            const numberOfParams = paramEnd - paramStart;
            switch (numberOfParams) {
              case 0:
                messageParams = void 0;
                break;
              case 1:
                messageParams = computeSingleParam(parameterStructures, args[paramStart]);
                break;
              default:
                if (parameterStructures === messages_1.ParameterStructures.byName) {
                  throw new Error(`Received ${numberOfParams} parameters for 'by Name' notification parameter structure.`);
                }
                messageParams = args.slice(paramStart, paramEnd).map((value) => undefinedToNull(value));
                break;
            }
          } else {
            const params = args;
            method = type.method;
            messageParams = computeMessageParams(type, params);
          }
          const notificationMessage = {
            jsonrpc: version,
            method,
            params: messageParams
          };
          traceSendingNotification(notificationMessage);
          return messageWriter.write(notificationMessage).catch((error) => {
            logger.error(`Sending notification failed.`);
            throw error;
          });
        },
        onNotification: (type, handler) => {
          throwIfClosedOrDisposed();
          let method;
          if (Is.func(type)) {
            starNotificationHandler = type;
          } else if (handler) {
            if (Is.string(type)) {
              method = type;
              notificationHandlers.set(type, { type: void 0, handler });
            } else {
              method = type.method;
              notificationHandlers.set(type.method, { type, handler });
            }
          }
          return {
            dispose: () => {
              if (method !== void 0) {
                notificationHandlers.delete(method);
              } else {
                starNotificationHandler = void 0;
              }
            }
          };
        },
        onProgress: (_type, token, handler) => {
          if (progressHandlers.has(token)) {
            throw new Error(`Progress handler for token ${token} already registered`);
          }
          progressHandlers.set(token, handler);
          return {
            dispose: () => {
              progressHandlers.delete(token);
            }
          };
        },
        sendProgress: (_type, token, value) => {
          return connection.sendNotification(ProgressNotification.type, { token, value });
        },
        onUnhandledProgress: unhandledProgressEmitter.event,
        sendRequest: (type, ...args) => {
          throwIfClosedOrDisposed();
          throwIfNotListening();
          let method;
          let messageParams;
          let token = void 0;
          if (Is.string(type)) {
            method = type;
            const first = args[0];
            const last = args[args.length - 1];
            let paramStart = 0;
            let parameterStructures = messages_1.ParameterStructures.auto;
            if (messages_1.ParameterStructures.is(first)) {
              paramStart = 1;
              parameterStructures = first;
            }
            let paramEnd = args.length;
            if (cancellation_1.CancellationToken.is(last)) {
              paramEnd = paramEnd - 1;
              token = last;
            }
            const numberOfParams = paramEnd - paramStart;
            switch (numberOfParams) {
              case 0:
                messageParams = void 0;
                break;
              case 1:
                messageParams = computeSingleParam(parameterStructures, args[paramStart]);
                break;
              default:
                if (parameterStructures === messages_1.ParameterStructures.byName) {
                  throw new Error(`Received ${numberOfParams} parameters for 'by Name' request parameter structure.`);
                }
                messageParams = args.slice(paramStart, paramEnd).map((value) => undefinedToNull(value));
                break;
            }
          } else {
            const params = args;
            method = type.method;
            messageParams = computeMessageParams(type, params);
            const numberOfParams = type.numberOfParams;
            token = cancellation_1.CancellationToken.is(params[numberOfParams]) ? params[numberOfParams] : void 0;
          }
          const id = sequenceNumber++;
          let disposable;
          if (token) {
            disposable = token.onCancellationRequested(() => {
              const p = cancellationStrategy.sender.sendCancellation(connection, id);
              if (p === void 0) {
                logger.log(`Received no promise from cancellation strategy when cancelling id ${id}`);
                return Promise.resolve();
              } else {
                return p.catch(() => {
                  logger.log(`Sending cancellation messages for id ${id} failed`);
                });
              }
            });
          }
          const requestMessage = {
            jsonrpc: version,
            id,
            method,
            params: messageParams
          };
          traceSendingRequest(requestMessage);
          if (typeof cancellationStrategy.sender.enableCancellation === "function") {
            cancellationStrategy.sender.enableCancellation(requestMessage);
          }
          return new Promise(async (resolve, reject) => {
            const resolveWithCleanup = (r) => {
              resolve(r);
              cancellationStrategy.sender.cleanup(id);
              disposable?.dispose();
            };
            const rejectWithCleanup = (r) => {
              reject(r);
              cancellationStrategy.sender.cleanup(id);
              disposable?.dispose();
            };
            const responsePromise = { method, timerStart: Date.now(), resolve: resolveWithCleanup, reject: rejectWithCleanup };
            try {
              responsePromises.set(id, responsePromise);
              await messageWriter.write(requestMessage);
            } catch (error) {
              responsePromises.delete(id);
              responsePromise.reject(new messages_1.ResponseError(messages_1.ErrorCodes.MessageWriteError, error.message ? error.message : "Unknown reason"));
              logger.error(`Sending request failed.`);
              throw error;
            }
          });
        },
        onRequest: (type, handler) => {
          throwIfClosedOrDisposed();
          let method = null;
          if (StarRequestHandler.is(type)) {
            method = void 0;
            starRequestHandler = type;
          } else if (Is.string(type)) {
            method = null;
            if (handler !== void 0) {
              method = type;
              requestHandlers.set(type, { handler, type: void 0 });
            }
          } else {
            if (handler !== void 0) {
              method = type.method;
              requestHandlers.set(type.method, { type, handler });
            }
          }
          return {
            dispose: () => {
              if (method === null) {
                return;
              }
              if (method !== void 0) {
                requestHandlers.delete(method);
              } else {
                starRequestHandler = void 0;
              }
            }
          };
        },
        hasPendingResponse: () => {
          return responsePromises.size > 0;
        },
        trace: async (_value, _tracer, sendNotificationOrTraceOptions) => {
          let _sendNotification = false;
          let _traceFormat = TraceFormat.Text;
          if (sendNotificationOrTraceOptions !== void 0) {
            if (Is.boolean(sendNotificationOrTraceOptions)) {
              _sendNotification = sendNotificationOrTraceOptions;
            } else {
              _sendNotification = sendNotificationOrTraceOptions.sendNotification || false;
              _traceFormat = sendNotificationOrTraceOptions.traceFormat || TraceFormat.Text;
            }
          }
          trace = _value;
          traceFormat = _traceFormat;
          if (trace === Trace.Off) {
            tracer = void 0;
          } else {
            tracer = _tracer;
          }
          if (_sendNotification && !isClosed() && !isDisposed()) {
            await connection.sendNotification(SetTraceNotification.type, { value: Trace.toString(_value) });
          }
        },
        onError: errorEmitter.event,
        onClose: closeEmitter.event,
        onUnhandledNotification: unhandledNotificationEmitter.event,
        onDispose: disposeEmitter.event,
        end: () => {
          messageWriter.end();
        },
        dispose: () => {
          if (isDisposed()) {
            return;
          }
          state = ConnectionState.Disposed;
          disposeEmitter.fire(void 0);
          const error = new messages_1.ResponseError(messages_1.ErrorCodes.PendingResponseRejected, "Pending response rejected since connection got disposed");
          for (const promise of responsePromises.values()) {
            promise.reject(error);
          }
          responsePromises = /* @__PURE__ */ new Map();
          requestTokens = /* @__PURE__ */ new Map();
          knownCanceledRequests = /* @__PURE__ */ new Set();
          messageQueue = new linkedMap_1.LinkedMap();
          if (Is.func(messageWriter.dispose)) {
            messageWriter.dispose();
          }
          if (Is.func(messageReader.dispose)) {
            messageReader.dispose();
          }
        },
        listen: () => {
          throwIfClosedOrDisposed();
          throwIfListening();
          state = ConnectionState.Listening;
          messageReader.listen(callback);
        },
        inspect: () => {
          (0, ral_1.default)().console.log("inspect");
        }
      };
      connection.onNotification(LogTraceNotification.type, (params) => {
        if (trace === Trace.Off || !tracer) {
          return;
        }
        const verbose = trace === Trace.Verbose || trace === Trace.Compact;
        tracer.log(params.message, verbose ? params.verbose : void 0);
      });
      connection.onNotification(ProgressNotification.type, (params) => {
        const handler = progressHandlers.get(params.token);
        if (handler) {
          handler(params.value);
        } else {
          unhandledProgressEmitter.fire(params);
        }
      });
      return connection;
    }
    exports.createMessageConnection = createMessageConnection3;
  }
});

// node_modules/vscode-jsonrpc/lib/common/api.js
var require_api = __commonJS({
  "node_modules/vscode-jsonrpc/lib/common/api.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.ProgressType = exports.ProgressToken = exports.createMessageConnection = exports.NullLogger = exports.ConnectionOptions = exports.ConnectionStrategy = exports.AbstractMessageBuffer = exports.WriteableStreamMessageWriter = exports.AbstractMessageWriter = exports.MessageWriter = exports.ReadableStreamMessageReader = exports.AbstractMessageReader = exports.MessageReader = exports.SharedArrayReceiverStrategy = exports.SharedArraySenderStrategy = exports.CancellationToken = exports.CancellationTokenSource = exports.Emitter = exports.Event = exports.Disposable = exports.LRUCache = exports.Touch = exports.LinkedMap = exports.ParameterStructures = exports.NotificationType9 = exports.NotificationType8 = exports.NotificationType7 = exports.NotificationType6 = exports.NotificationType5 = exports.NotificationType4 = exports.NotificationType3 = exports.NotificationType2 = exports.NotificationType1 = exports.NotificationType0 = exports.NotificationType = exports.ErrorCodes = exports.ResponseError = exports.RequestType9 = exports.RequestType8 = exports.RequestType7 = exports.RequestType6 = exports.RequestType5 = exports.RequestType4 = exports.RequestType3 = exports.RequestType2 = exports.RequestType1 = exports.RequestType0 = exports.RequestType = exports.Message = exports.RAL = void 0;
    exports.MessageStrategy = exports.CancellationStrategy = exports.CancellationSenderStrategy = exports.CancellationReceiverStrategy = exports.ConnectionError = exports.ConnectionErrors = exports.LogTraceNotification = exports.SetTraceNotification = exports.TraceFormat = exports.TraceValues = exports.Trace = void 0;
    var messages_1 = require_messages();
    Object.defineProperty(exports, "Message", { enumerable: true, get: function() {
      return messages_1.Message;
    } });
    Object.defineProperty(exports, "RequestType", { enumerable: true, get: function() {
      return messages_1.RequestType;
    } });
    Object.defineProperty(exports, "RequestType0", { enumerable: true, get: function() {
      return messages_1.RequestType0;
    } });
    Object.defineProperty(exports, "RequestType1", { enumerable: true, get: function() {
      return messages_1.RequestType1;
    } });
    Object.defineProperty(exports, "RequestType2", { enumerable: true, get: function() {
      return messages_1.RequestType2;
    } });
    Object.defineProperty(exports, "RequestType3", { enumerable: true, get: function() {
      return messages_1.RequestType3;
    } });
    Object.defineProperty(exports, "RequestType4", { enumerable: true, get: function() {
      return messages_1.RequestType4;
    } });
    Object.defineProperty(exports, "RequestType5", { enumerable: true, get: function() {
      return messages_1.RequestType5;
    } });
    Object.defineProperty(exports, "RequestType6", { enumerable: true, get: function() {
      return messages_1.RequestType6;
    } });
    Object.defineProperty(exports, "RequestType7", { enumerable: true, get: function() {
      return messages_1.RequestType7;
    } });
    Object.defineProperty(exports, "RequestType8", { enumerable: true, get: function() {
      return messages_1.RequestType8;
    } });
    Object.defineProperty(exports, "RequestType9", { enumerable: true, get: function() {
      return messages_1.RequestType9;
    } });
    Object.defineProperty(exports, "ResponseError", { enumerable: true, get: function() {
      return messages_1.ResponseError;
    } });
    Object.defineProperty(exports, "ErrorCodes", { enumerable: true, get: function() {
      return messages_1.ErrorCodes;
    } });
    Object.defineProperty(exports, "NotificationType", { enumerable: true, get: function() {
      return messages_1.NotificationType;
    } });
    Object.defineProperty(exports, "NotificationType0", { enumerable: true, get: function() {
      return messages_1.NotificationType0;
    } });
    Object.defineProperty(exports, "NotificationType1", { enumerable: true, get: function() {
      return messages_1.NotificationType1;
    } });
    Object.defineProperty(exports, "NotificationType2", { enumerable: true, get: function() {
      return messages_1.NotificationType2;
    } });
    Object.defineProperty(exports, "NotificationType3", { enumerable: true, get: function() {
      return messages_1.NotificationType3;
    } });
    Object.defineProperty(exports, "NotificationType4", { enumerable: true, get: function() {
      return messages_1.NotificationType4;
    } });
    Object.defineProperty(exports, "NotificationType5", { enumerable: true, get: function() {
      return messages_1.NotificationType5;
    } });
    Object.defineProperty(exports, "NotificationType6", { enumerable: true, get: function() {
      return messages_1.NotificationType6;
    } });
    Object.defineProperty(exports, "NotificationType7", { enumerable: true, get: function() {
      return messages_1.NotificationType7;
    } });
    Object.defineProperty(exports, "NotificationType8", { enumerable: true, get: function() {
      return messages_1.NotificationType8;
    } });
    Object.defineProperty(exports, "NotificationType9", { enumerable: true, get: function() {
      return messages_1.NotificationType9;
    } });
    Object.defineProperty(exports, "ParameterStructures", { enumerable: true, get: function() {
      return messages_1.ParameterStructures;
    } });
    var linkedMap_1 = require_linkedMap();
    Object.defineProperty(exports, "LinkedMap", { enumerable: true, get: function() {
      return linkedMap_1.LinkedMap;
    } });
    Object.defineProperty(exports, "LRUCache", { enumerable: true, get: function() {
      return linkedMap_1.LRUCache;
    } });
    Object.defineProperty(exports, "Touch", { enumerable: true, get: function() {
      return linkedMap_1.Touch;
    } });
    var disposable_1 = require_disposable();
    Object.defineProperty(exports, "Disposable", { enumerable: true, get: function() {
      return disposable_1.Disposable;
    } });
    var events_1 = require_events();
    Object.defineProperty(exports, "Event", { enumerable: true, get: function() {
      return events_1.Event;
    } });
    Object.defineProperty(exports, "Emitter", { enumerable: true, get: function() {
      return events_1.Emitter;
    } });
    var cancellation_1 = require_cancellation();
    Object.defineProperty(exports, "CancellationTokenSource", { enumerable: true, get: function() {
      return cancellation_1.CancellationTokenSource;
    } });
    Object.defineProperty(exports, "CancellationToken", { enumerable: true, get: function() {
      return cancellation_1.CancellationToken;
    } });
    var sharedArrayCancellation_1 = require_sharedArrayCancellation();
    Object.defineProperty(exports, "SharedArraySenderStrategy", { enumerable: true, get: function() {
      return sharedArrayCancellation_1.SharedArraySenderStrategy;
    } });
    Object.defineProperty(exports, "SharedArrayReceiverStrategy", { enumerable: true, get: function() {
      return sharedArrayCancellation_1.SharedArrayReceiverStrategy;
    } });
    var messageReader_1 = require_messageReader();
    Object.defineProperty(exports, "MessageReader", { enumerable: true, get: function() {
      return messageReader_1.MessageReader;
    } });
    Object.defineProperty(exports, "AbstractMessageReader", { enumerable: true, get: function() {
      return messageReader_1.AbstractMessageReader;
    } });
    Object.defineProperty(exports, "ReadableStreamMessageReader", { enumerable: true, get: function() {
      return messageReader_1.ReadableStreamMessageReader;
    } });
    var messageWriter_1 = require_messageWriter();
    Object.defineProperty(exports, "MessageWriter", { enumerable: true, get: function() {
      return messageWriter_1.MessageWriter;
    } });
    Object.defineProperty(exports, "AbstractMessageWriter", { enumerable: true, get: function() {
      return messageWriter_1.AbstractMessageWriter;
    } });
    Object.defineProperty(exports, "WriteableStreamMessageWriter", { enumerable: true, get: function() {
      return messageWriter_1.WriteableStreamMessageWriter;
    } });
    var messageBuffer_1 = require_messageBuffer();
    Object.defineProperty(exports, "AbstractMessageBuffer", { enumerable: true, get: function() {
      return messageBuffer_1.AbstractMessageBuffer;
    } });
    var connection_1 = require_connection();
    Object.defineProperty(exports, "ConnectionStrategy", { enumerable: true, get: function() {
      return connection_1.ConnectionStrategy;
    } });
    Object.defineProperty(exports, "ConnectionOptions", { enumerable: true, get: function() {
      return connection_1.ConnectionOptions;
    } });
    Object.defineProperty(exports, "NullLogger", { enumerable: true, get: function() {
      return connection_1.NullLogger;
    } });
    Object.defineProperty(exports, "createMessageConnection", { enumerable: true, get: function() {
      return connection_1.createMessageConnection;
    } });
    Object.defineProperty(exports, "ProgressToken", { enumerable: true, get: function() {
      return connection_1.ProgressToken;
    } });
    Object.defineProperty(exports, "ProgressType", { enumerable: true, get: function() {
      return connection_1.ProgressType;
    } });
    Object.defineProperty(exports, "Trace", { enumerable: true, get: function() {
      return connection_1.Trace;
    } });
    Object.defineProperty(exports, "TraceValues", { enumerable: true, get: function() {
      return connection_1.TraceValues;
    } });
    Object.defineProperty(exports, "TraceFormat", { enumerable: true, get: function() {
      return connection_1.TraceFormat;
    } });
    Object.defineProperty(exports, "SetTraceNotification", { enumerable: true, get: function() {
      return connection_1.SetTraceNotification;
    } });
    Object.defineProperty(exports, "LogTraceNotification", { enumerable: true, get: function() {
      return connection_1.LogTraceNotification;
    } });
    Object.defineProperty(exports, "ConnectionErrors", { enumerable: true, get: function() {
      return connection_1.ConnectionErrors;
    } });
    Object.defineProperty(exports, "ConnectionError", { enumerable: true, get: function() {
      return connection_1.ConnectionError;
    } });
    Object.defineProperty(exports, "CancellationReceiverStrategy", { enumerable: true, get: function() {
      return connection_1.CancellationReceiverStrategy;
    } });
    Object.defineProperty(exports, "CancellationSenderStrategy", { enumerable: true, get: function() {
      return connection_1.CancellationSenderStrategy;
    } });
    Object.defineProperty(exports, "CancellationStrategy", { enumerable: true, get: function() {
      return connection_1.CancellationStrategy;
    } });
    Object.defineProperty(exports, "MessageStrategy", { enumerable: true, get: function() {
      return connection_1.MessageStrategy;
    } });
    var ral_1 = require_ral();
    exports.RAL = ral_1.default;
  }
});

// node_modules/vscode-jsonrpc/lib/node/ril.js
var require_ril = __commonJS({
  "node_modules/vscode-jsonrpc/lib/node/ril.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var util_1 = __require("util");
    var api_1 = require_api();
    var MessageBuffer = class _MessageBuffer extends api_1.AbstractMessageBuffer {
      constructor(encoding = "utf-8") {
        super(encoding);
      }
      emptyBuffer() {
        return _MessageBuffer.emptyBuffer;
      }
      fromString(value, encoding) {
        return Buffer.from(value, encoding);
      }
      toString(value, encoding) {
        if (value instanceof Buffer) {
          return value.toString(encoding);
        } else {
          return new util_1.TextDecoder(encoding).decode(value);
        }
      }
      asNative(buffer, length) {
        if (length === void 0) {
          return buffer instanceof Buffer ? buffer : Buffer.from(buffer);
        } else {
          return buffer instanceof Buffer ? buffer.slice(0, length) : Buffer.from(buffer, 0, length);
        }
      }
      allocNative(length) {
        return Buffer.allocUnsafe(length);
      }
    };
    MessageBuffer.emptyBuffer = Buffer.allocUnsafe(0);
    var ReadableStreamWrapper = class {
      constructor(stream) {
        this.stream = stream;
      }
      onClose(listener) {
        this.stream.on("close", listener);
        return api_1.Disposable.create(() => this.stream.off("close", listener));
      }
      onError(listener) {
        this.stream.on("error", listener);
        return api_1.Disposable.create(() => this.stream.off("error", listener));
      }
      onEnd(listener) {
        this.stream.on("end", listener);
        return api_1.Disposable.create(() => this.stream.off("end", listener));
      }
      onData(listener) {
        this.stream.on("data", listener);
        return api_1.Disposable.create(() => this.stream.off("data", listener));
      }
    };
    var WritableStreamWrapper = class {
      constructor(stream) {
        this.stream = stream;
      }
      onClose(listener) {
        this.stream.on("close", listener);
        return api_1.Disposable.create(() => this.stream.off("close", listener));
      }
      onError(listener) {
        this.stream.on("error", listener);
        return api_1.Disposable.create(() => this.stream.off("error", listener));
      }
      onEnd(listener) {
        this.stream.on("end", listener);
        return api_1.Disposable.create(() => this.stream.off("end", listener));
      }
      write(data, encoding) {
        return new Promise((resolve, reject) => {
          const callback = (error) => {
            if (error === void 0 || error === null) {
              resolve();
            } else {
              reject(error);
            }
          };
          if (typeof data === "string") {
            this.stream.write(data, encoding, callback);
          } else {
            this.stream.write(data, callback);
          }
        });
      }
      end() {
        this.stream.end();
      }
    };
    var _ril = Object.freeze({
      messageBuffer: Object.freeze({
        create: (encoding) => new MessageBuffer(encoding)
      }),
      applicationJson: Object.freeze({
        encoder: Object.freeze({
          name: "application/json",
          encode: (msg, options) => {
            try {
              return Promise.resolve(Buffer.from(JSON.stringify(msg, void 0, 0), options.charset));
            } catch (err) {
              return Promise.reject(err);
            }
          }
        }),
        decoder: Object.freeze({
          name: "application/json",
          decode: (buffer, options) => {
            try {
              if (buffer instanceof Buffer) {
                return Promise.resolve(JSON.parse(buffer.toString(options.charset)));
              } else {
                return Promise.resolve(JSON.parse(new util_1.TextDecoder(options.charset).decode(buffer)));
              }
            } catch (err) {
              return Promise.reject(err);
            }
          }
        })
      }),
      stream: Object.freeze({
        asReadableStream: (stream) => new ReadableStreamWrapper(stream),
        asWritableStream: (stream) => new WritableStreamWrapper(stream)
      }),
      console,
      timer: Object.freeze({
        setTimeout(callback, ms, ...args) {
          const handle = setTimeout(callback, ms, ...args);
          return { dispose: () => clearTimeout(handle) };
        },
        setImmediate(callback, ...args) {
          const handle = setImmediate(callback, ...args);
          return { dispose: () => clearImmediate(handle) };
        },
        setInterval(callback, ms, ...args) {
          const handle = setInterval(callback, ms, ...args);
          return { dispose: () => clearInterval(handle) };
        }
      })
    });
    function RIL() {
      return _ril;
    }
    (function(RIL2) {
      function install2() {
        api_1.RAL.install(_ril);
      }
      RIL2.install = install2;
    })(RIL || (RIL = {}));
    exports.default = RIL;
  }
});

// node_modules/vscode-jsonrpc/lib/node/main.js
var require_main = __commonJS({
  "node_modules/vscode-jsonrpc/lib/node/main.js"(exports) {
    "use strict";
    var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __exportStar = exports && exports.__exportStar || function(m, exports2) {
      for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p)) __createBinding(exports2, m, p);
    };
    Object.defineProperty(exports, "__esModule", { value: true });
    exports.createMessageConnection = exports.createServerSocketTransport = exports.createClientSocketTransport = exports.createServerPipeTransport = exports.createClientPipeTransport = exports.generateRandomPipeName = exports.StreamMessageWriter = exports.StreamMessageReader = exports.SocketMessageWriter = exports.SocketMessageReader = exports.PortMessageWriter = exports.PortMessageReader = exports.IPCMessageWriter = exports.IPCMessageReader = void 0;
    var ril_1 = require_ril();
    ril_1.default.install();
    var path15 = __require("path");
    var os2 = __require("os");
    var crypto_1 = __require("crypto");
    var net_1 = __require("net");
    var api_1 = require_api();
    __exportStar(require_api(), exports);
    var IPCMessageReader = class extends api_1.AbstractMessageReader {
      constructor(process2) {
        super();
        this.process = process2;
        let eventEmitter = this.process;
        eventEmitter.on("error", (error) => this.fireError(error));
        eventEmitter.on("close", () => this.fireClose());
      }
      listen(callback) {
        this.process.on("message", callback);
        return api_1.Disposable.create(() => this.process.off("message", callback));
      }
    };
    exports.IPCMessageReader = IPCMessageReader;
    var IPCMessageWriter = class extends api_1.AbstractMessageWriter {
      constructor(process2) {
        super();
        this.process = process2;
        this.errorCount = 0;
        const eventEmitter = this.process;
        eventEmitter.on("error", (error) => this.fireError(error));
        eventEmitter.on("close", () => this.fireClose);
      }
      write(msg) {
        try {
          if (typeof this.process.send === "function") {
            this.process.send(msg, void 0, void 0, (error) => {
              if (error) {
                this.errorCount++;
                this.handleError(error, msg);
              } else {
                this.errorCount = 0;
              }
            });
          }
          return Promise.resolve();
        } catch (error) {
          this.handleError(error, msg);
          return Promise.reject(error);
        }
      }
      handleError(error, msg) {
        this.errorCount++;
        this.fireError(error, msg, this.errorCount);
      }
      end() {
      }
    };
    exports.IPCMessageWriter = IPCMessageWriter;
    var PortMessageReader = class extends api_1.AbstractMessageReader {
      constructor(port) {
        super();
        this.onData = new api_1.Emitter();
        port.on("close", () => this.fireClose);
        port.on("error", (error) => this.fireError(error));
        port.on("message", (message) => {
          this.onData.fire(message);
        });
      }
      listen(callback) {
        return this.onData.event(callback);
      }
    };
    exports.PortMessageReader = PortMessageReader;
    var PortMessageWriter = class extends api_1.AbstractMessageWriter {
      constructor(port) {
        super();
        this.port = port;
        this.errorCount = 0;
        port.on("close", () => this.fireClose());
        port.on("error", (error) => this.fireError(error));
      }
      write(msg) {
        try {
          this.port.postMessage(msg);
          return Promise.resolve();
        } catch (error) {
          this.handleError(error, msg);
          return Promise.reject(error);
        }
      }
      handleError(error, msg) {
        this.errorCount++;
        this.fireError(error, msg, this.errorCount);
      }
      end() {
      }
    };
    exports.PortMessageWriter = PortMessageWriter;
    var SocketMessageReader = class extends api_1.ReadableStreamMessageReader {
      constructor(socket, encoding = "utf-8") {
        super((0, ril_1.default)().stream.asReadableStream(socket), encoding);
      }
    };
    exports.SocketMessageReader = SocketMessageReader;
    var SocketMessageWriter = class extends api_1.WriteableStreamMessageWriter {
      constructor(socket, options) {
        super((0, ril_1.default)().stream.asWritableStream(socket), options);
        this.socket = socket;
      }
      dispose() {
        super.dispose();
        this.socket.destroy();
      }
    };
    exports.SocketMessageWriter = SocketMessageWriter;
    var StreamMessageReader3 = class extends api_1.ReadableStreamMessageReader {
      constructor(readable, encoding) {
        super((0, ril_1.default)().stream.asReadableStream(readable), encoding);
      }
    };
    exports.StreamMessageReader = StreamMessageReader3;
    var StreamMessageWriter4 = class extends api_1.WriteableStreamMessageWriter {
      constructor(writable, options) {
        super((0, ril_1.default)().stream.asWritableStream(writable), options);
      }
    };
    exports.StreamMessageWriter = StreamMessageWriter4;
    var XDG_RUNTIME_DIR = process.env["XDG_RUNTIME_DIR"];
    var safeIpcPathLengths = /* @__PURE__ */ new Map([
      ["linux", 107],
      ["darwin", 103]
    ]);
    function generateRandomPipeName() {
      const randomSuffix = (0, crypto_1.randomBytes)(21).toString("hex");
      if (process.platform === "win32") {
        return `\\\\.\\pipe\\vscode-jsonrpc-${randomSuffix}-sock`;
      }
      let result;
      if (XDG_RUNTIME_DIR) {
        result = path15.join(XDG_RUNTIME_DIR, `vscode-ipc-${randomSuffix}.sock`);
      } else {
        result = path15.join(os2.tmpdir(), `vscode-${randomSuffix}.sock`);
      }
      const limit = safeIpcPathLengths.get(process.platform);
      if (limit !== void 0 && result.length > limit) {
        (0, ril_1.default)().console.warn(`WARNING: IPC handle "${result}" is longer than ${limit} characters.`);
      }
      return result;
    }
    exports.generateRandomPipeName = generateRandomPipeName;
    function createClientPipeTransport(pipeName, encoding = "utf-8") {
      let connectResolve;
      const connected = new Promise((resolve, _reject) => {
        connectResolve = resolve;
      });
      return new Promise((resolve, reject) => {
        let server = (0, net_1.createServer)((socket) => {
          server.close();
          connectResolve([
            new SocketMessageReader(socket, encoding),
            new SocketMessageWriter(socket, encoding)
          ]);
        });
        server.on("error", reject);
        server.listen(pipeName, () => {
          server.removeListener("error", reject);
          resolve({
            onConnected: () => {
              return connected;
            }
          });
        });
      });
    }
    exports.createClientPipeTransport = createClientPipeTransport;
    function createServerPipeTransport(pipeName, encoding = "utf-8") {
      const socket = (0, net_1.createConnection)(pipeName);
      return [
        new SocketMessageReader(socket, encoding),
        new SocketMessageWriter(socket, encoding)
      ];
    }
    exports.createServerPipeTransport = createServerPipeTransport;
    function createClientSocketTransport(port, encoding = "utf-8") {
      let connectResolve;
      const connected = new Promise((resolve, _reject) => {
        connectResolve = resolve;
      });
      return new Promise((resolve, reject) => {
        const server = (0, net_1.createServer)((socket) => {
          server.close();
          connectResolve([
            new SocketMessageReader(socket, encoding),
            new SocketMessageWriter(socket, encoding)
          ]);
        });
        server.on("error", reject);
        server.listen(port, "127.0.0.1", () => {
          server.removeListener("error", reject);
          resolve({
            onConnected: () => {
              return connected;
            }
          });
        });
      });
    }
    exports.createClientSocketTransport = createClientSocketTransport;
    function createServerSocketTransport(port, encoding = "utf-8") {
      const socket = (0, net_1.createConnection)(port, "127.0.0.1");
      return [
        new SocketMessageReader(socket, encoding),
        new SocketMessageWriter(socket, encoding)
      ];
    }
    exports.createServerSocketTransport = createServerSocketTransport;
    function isReadableStream(value) {
      const candidate = value;
      return candidate.read !== void 0 && candidate.addListener !== void 0;
    }
    function isWritableStream(value) {
      const candidate = value;
      return candidate.write !== void 0 && candidate.addListener !== void 0;
    }
    function createMessageConnection3(input, output, logger, options) {
      if (!logger) {
        logger = api_1.NullLogger;
      }
      const reader = isReadableStream(input) ? new StreamMessageReader3(input) : input;
      const writer = isWritableStream(output) ? new StreamMessageWriter4(output) : output;
      if (api_1.ConnectionStrategy.is(options)) {
        options = { connectionStrategy: options };
      }
      return (0, api_1.createMessageConnection)(reader, writer, logger, options);
    }
    exports.createMessageConnection = createMessageConnection3;
  }
});

// node_modules/vscode-jsonrpc/node.js
var require_node = __commonJS({
  "node_modules/vscode-jsonrpc/node.js"(exports, module) {
    "use strict";
    module.exports = require_main();
  }
});

// src/worker.ts
import { realpath as realpath8 } from "node:fs/promises";

// src/source-access.ts
import { constants } from "node:fs";
import { lstat, open, readdir as readdir2, realpath, stat as stat2 } from "node:fs/promises";
import { homedir as homedir2 } from "node:os";
import path2 from "node:path";
import { fileURLToPath } from "node:url";

// src/runtime.ts
import { createHash, randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { createWriteStream, existsSync } from "node:fs";
import { access, mkdir, readdir, readFile, rename, rm, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { promisify } from "node:util";
var run = promisify(execFile);
function systemTar() {
  if (process.platform !== "win32") return "tar";
  const file = path.join(process.env.SystemRoot ?? process.env.SYSTEMROOT ?? "C:\\Windows", "System32", "tar.exe");
  return existsSync(file) ? file : "tar";
}
var CACHE = path.join(homedir(), ".cache", "orca-java-navigation");
var JDT_VERSION = "1.63.0";
var JDT_ARCHIVE = "jdt-language-server-1.63.0-202610191322.tar.gz";
var JDT_URL = `https://download.eclipse.org/jdtls/milestones/${JDT_VERSION}/${JDT_ARCHIVE}`;
var JDT_SHA256 = "b1f2abe0b3cccb462cf64fb4a5587c7d09df60cf8be7748b152cbd89d018bdc4";
var LOMBOK_SHA256 = "3488a4e9994c26596baaceebee58cad36a50e3bdaec5be72b5834d3c3b560306";
var TEMURIN_RELEASE = "jdk-25.0.5.1+2";
var TEMURIN_BASE = "https://github.com/adoptium/temurin25-binaries/releases/download/jdk-25.0.5.1%2B2/";
var TEMURIN = {
  "windows-x64": { file: "OpenJDK25U-jdk_x64_windows_hotspot_25.0.5.1_2.zip", sha256: "849d380ab0a64d9098e7d3a2de28beb73841c3b255c8284f019ccd8748c5eb5b" },
  "linux-x64": { file: "OpenJDK25U-jdk_x64_linux_hotspot_25.0.5.1_2.tar.gz", sha256: "760f91b22c3efc9bd1b64ff950598231be82928cc807e30691a0e7a2995a62c0" },
  "linux-aarch64": { file: "OpenJDK25U-jdk_aarch64_linux_hotspot_25.0.5.1_2.tar.gz", sha256: "c37879e0d08eeb1baa69fcbb7758cd455b7b1c0ceab1e2a136ccb1713c530984" },
  "mac-x64": { file: "OpenJDK25U-jdk_x64_mac_hotspot_25.0.5.1_2.tar.gz", sha256: "b4b96fb7b9babd1b4faab1238e1835d0d7dd77b0690d220643c749a9ac00db36" },
  "mac-aarch64": { file: "OpenJDK25U-jdk_aarch64_mac_hotspot_25.0.5.1_2.tar.gz", sha256: "248353ea41be39d5d2c1c67c7ce0ae4d1668966aacd0c5308464bc1be42f677b" }
};
var ENV_ALLOWED = /* @__PURE__ */ new Set([
  "PATH",
  "PATHEXT",
  "HOME",
  "USERPROFILE",
  "HOMEDRIVE",
  "HOMEPATH",
  "USER",
  "USERNAME",
  "LOGNAME",
  "SHELL",
  "LANG",
  "LANGUAGE",
  "TZ",
  "TMP",
  "TEMP",
  "TMPDIR",
  "SYSTEMROOT",
  "SYSTEMDRIVE",
  "WINDIR",
  "COMSPEC",
  "OS",
  "APPDATA",
  "LOCALAPPDATA",
  "PROGRAMDATA",
  "PROGRAMFILES",
  "PROGRAMFILES(X86)",
  "PROGRAMW6432",
  "COMMONPROGRAMFILES",
  "COMMONPROGRAMFILES(X86)",
  "COMPUTERNAME",
  "NUMBER_OF_PROCESSORS",
  "PROCESSOR_ARCHITECTURE",
  "JAVA_HOME",
  "JAVA_TOOL_OPTIONS",
  "JDK_JAVA_OPTIONS",
  "_JAVA_OPTIONS",
  "M2_HOME",
  "MAVEN_OPTS",
  "MAVEN_CONFIG",
  "MAVEN_ARGS",
  "GRADLE_USER_HOME",
  "GRADLE_OPTS",
  "HTTP_PROXY",
  "HTTPS_PROXY",
  "NO_PROXY",
  "ALL_PROXY",
  "SSL_CERT_FILE",
  "SSL_CERT_DIR"
]);
var ENV_PREFIXES = ["LC_", "XDG_"];
function parseExtraEnv(value) {
  if (typeof value !== "string") return [];
  return [...new Set(value.split(/[\s,;]+/).filter((name) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(name)))].slice(0, 50);
}
function childEnv(extra = [], source2 = process.env) {
  const wanted = new Set(extra.map((name) => name.toUpperCase()));
  const env = {};
  for (const [name, value] of Object.entries(source2)) {
    const key = name.toUpperCase();
    if (value !== void 0 && (ENV_ALLOWED.has(key) || wanted.has(key) || ENV_PREFIXES.some((prefix) => key.startsWith(prefix)))) env[name] = value;
  }
  return env;
}
function withProfile(env, platform = process.platform) {
  if (platform !== "win32") return env;
  const home = env.USERPROFILE || homedir();
  return { ...env, APPDATA: env.APPDATA || path.join(home, "AppData", "Roaming"), LOCALAPPDATA: env.LOCALAPPDATA || path.join(home, "AppData", "Local") };
}
async function validateSettings(settings) {
  const checked = {};
  for (const key of ["javaHome", "projectJavaHome", "languageServerHome"]) {
    const value = settings[key];
    if (value === void 0 || value === null || value === "") continue;
    if (typeof value !== "string" || value.includes("\0") || !path.isAbsolute(value)) throw new Error(`Setting ${key} must be an absolute path to a folder`);
    if (!await stat(value).then((info) => info.isDirectory(), () => false)) throw new Error(`Setting ${key} does not point to an existing folder: ${value}`);
    checked[key] = path.normalize(value);
  }
  return { ...checked, extraEnv: parseExtraEnv(settings.extraEnv).join(",") };
}
async function exists(file) {
  return access(file).then(() => true, () => false);
}
async function download(url, destination, sha256, progress) {
  const response = await fetch(url, { signal: AbortSignal.timeout(6e5) });
  if (!response.ok || !response.body) throw new Error(`Download failed (HTTP ${response.status}): ${url}`);
  const size = Number(response.headers.get("content-length"));
  const hash = createHash("sha256");
  let received = 0;
  let lastUpdate = 0;
  const meter = new Transform({ transform(chunk, _encoding, callback) {
    received += chunk.length;
    if (received > 600 * 1024 * 1024) return callback(new Error("The downloaded file exceeds the maximum allowed size"));
    hash.update(chunk);
    if (Date.now() - lastUpdate > 1e3) {
      lastUpdate = Date.now();
      progress(`Downloading runtime components: ${Math.round(received / 1024 / 1024)} MB${size ? ` / ${Math.round(size / 1024 / 1024)} MB` : ""}`);
    }
    callback(null, chunk);
  } });
  await pipeline(Readable.fromWeb(response.body), meter, createWriteStream(destination, { flags: "wx" }));
  if (hash.digest("hex") !== sha256.toLowerCase()) throw new Error("Download verification failed; please try again");
}
async function extract(url, checksum, destination, progress) {
  await mkdir(CACHE, { recursive: true });
  const staging = `${destination}.partial-${randomUUID()}`;
  const archive = `${staging}.tar.gz`;
  await mkdir(staging, { recursive: true });
  try {
    await download(url, archive, checksum, progress);
    progress("Verification passed; extracting runtime components\u2026");
    await run(systemTar(), ["-xf", archive, "-C", staging], { timeout: 12e4 });
    try {
      await rename(staging, destination);
    } catch (error) {
      if (!await exists(destination)) throw error;
    }
  } finally {
    await rm(archive, { force: true });
    await rm(staging, { force: true, recursive: true });
  }
}
var JAVA = process.platform === "win32" ? "java.exe" : "java";
var JAVA_SUFFIXES = [`bin/${JAVA}`, `Contents/Home/bin/${JAVA}`];
async function findJava(directory2) {
  for (const suffix of JAVA_SUFFIXES) {
    const file = path.join(directory2, suffix);
    if (await exists(file)) return file;
  }
  for (const entry of await readdir(directory2, { withFileTypes: true }).catch(() => [])) {
    if (!entry.isDirectory()) continue;
    for (const suffix of JAVA_SUFFIXES) {
      const file = path.join(directory2, entry.name, suffix);
      if (await exists(file)) return file;
    }
  }
  return null;
}
async function validJava(file) {
  try {
    const { stderr, stdout } = await run(file, ["-version"], { timeout: 1e4 });
    return Number(`${stderr}${stdout}`.match(/version "(\d+)/)?.[1] ?? 0) >= 25;
  } catch {
    return false;
  }
}
async function ensureJava(settings, progress) {
  if (settings.javaHome) {
    const java2 = await findJava(settings.javaHome);
    if (!java2 || !await validJava(java2)) throw new Error("The language server JDK requires Java 25 or later; check the plugin settings");
    return java2;
  }
  const cached = path.join(CACHE, "jdk-25");
  if (await exists(cached)) {
    const java2 = await findJava(cached);
    if (java2 && await validJava(java2)) return java2;
  }
  const candidates = [process.env.JAVA_HOME && path.join(process.env.JAVA_HOME, `bin/${JAVA}`), "java"];
  if (process.platform === "darwin") {
    try {
      const { stdout } = await run("/usr/libexec/java_home", ["-v", "25"], { timeout: 8e3 });
      candidates.unshift(path.join(stdout.trim(), "bin/java"));
    } catch {
    }
  }
  for (const java2 of candidates) if (java2 && await validJava(java2)) return java2;
  const os2 = process.platform === "darwin" ? "mac" : process.platform === "linux" ? "linux" : process.platform === "win32" ? "windows" : null;
  const architecture = process.arch === "arm64" ? "aarch64" : process.arch === "x64" ? "x64" : null;
  if (!os2 || !architecture) throw new Error("Set the Java 25 installation folder in the plugin settings");
  const build = TEMURIN[`${os2}-${architecture}`];
  if (!build) throw new Error("Set the Java 25 installation folder in the plugin settings");
  progress(`First use: preparing the Java runtime for the language service (Temurin ${TEMURIN_RELEASE})\u2026`);
  await extract(`${TEMURIN_BASE}${build.file}`, build.sha256, cached, progress);
  const java = await findJava(cached);
  if (!java || !await validJava(java)) throw new Error("Failed to install the Java runtime");
  return java;
}
async function ensureRuntime(rawSettings = {}, progress = () => {
}) {
  const settings = await validateSettings(rawSettings);
  const java = await ensureJava(settings, progress);
  const server = settings.languageServerHome || path.join(CACHE, `jdtls-${JDT_VERSION}`);
  if (!await exists(path.join(server, "plugins"))) {
    if (settings.languageServerHome) throw new Error("The JDT LS folder is missing its plugins folder; check the plugin settings");
    progress("First use: preparing the Java language server\u2026");
    await extract(JDT_URL, JDT_SHA256, server, progress);
  }
  let projectJavaHome = settings.projectJavaHome;
  if (!projectJavaHome && process.platform === "darwin") {
    try {
      projectJavaHome = (await run("/usr/libexec/java_home", ["-v", "1.8"], { timeout: 8e3 })).stdout.trim();
    } catch {
    }
  }
  let projectJavaName;
  if (projectJavaHome) {
    const release = await readFile(path.join(projectJavaHome, "release"), "utf8").catch(() => "");
    let major = release.match(/JAVA_VERSION="(1\.8|\d+)/)?.[1];
    if (!major) {
      const version = await run(path.join(projectJavaHome, `bin/${JAVA}`), ["-version"], { timeout: 1e4 });
      major = `${version.stderr}${version.stdout}`.match(/version "(1\.8|\d+)/)?.[1];
    }
    if (!major) throw new Error("Could not determine the project JDK version; check the project JDK folder in the plugin settings");
    projectJavaName = `JavaSE-${major}`;
  }
  const lombok = path.join(CACHE, "lombok-1.18.42.jar");
  if (!await exists(lombok)) {
    progress("Preparing Lombok analysis support\u2026");
    const temporary = `${lombok}.${randomUUID()}.part`;
    try {
      await download("https://repo.maven.apache.org/maven2/org/projectlombok/lombok/1.18.42/lombok-1.18.42.jar", temporary, LOMBOK_SHA256, progress);
      await rename(temporary, lombok);
    } finally {
      await rm(temporary, { force: true });
    }
  }
  progress("Java runtime ready");
  return { java, server, projectJavaHome, projectJavaName, lombok, extraEnv: parseExtraEnv(settings.extraEnv) };
}

// src/source-access.ts
var MAX_SOURCE_BYTES = 8 * 1024 * 1024;
var READ_FLAGS = process.platform === "win32" ? constants.O_RDONLY : constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK;
var JAVA2 = process.platform === "win32" ? "java.exe" : "java";
function inside(root, file) {
  const relative = path2.relative(root, file);
  return relative !== ".." && !relative.startsWith(`..${path2.sep}`) && !path2.isAbsolute(relative);
}
async function readSourceDocument(file, roots, maxBytes = MAX_SOURCE_BYTES) {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 0) throw new RangeError("Invalid source byte limit");
  const limit = BigInt(maxBytes);
  const canonical = await realpath(file);
  if (!roots.some((root) => inside(root, canonical))) throw new Error("The source file is outside the allowed roots");
  const before = await lstat(canonical, { bigint: true });
  if (!before.isFile()) throw new Error("The source path is not a regular file");
  if (before.size > limit) throw new Error("The source file exceeds the byte limit");
  const handle = await open(canonical, READ_FLAGS);
  try {
    const info = await handle.stat({ bigint: true });
    if (!info.isFile() || info.dev !== before.dev || info.ino !== before.ino || await realpath(canonical) !== canonical) {
      throw new Error("The source path changed before it could be read");
    }
    if (info.size > limit) throw new Error("The source file exceeds the byte limit");
    const buffer = Buffer.allocUnsafe(Number(info.size) + 1);
    let length = 0;
    while (length < buffer.length) {
      const { bytesRead } = await handle.read(buffer, length, buffer.length - length, length);
      if (!bytesRead) return { path: canonical, text: buffer.toString("utf8", 0, length) };
      length += bytesRead;
    }
    if (length > maxBytes) throw new Error("The source file exceeds the byte limit");
    throw new Error("The source file grew while it was being read");
  } finally {
    await handle.close();
  }
}
async function readSource(file, roots, maxBytes) {
  return (await readSourceDocument(file, roots, maxBytes)).text;
}
async function directory(file) {
  try {
    const resolved = await realpath(file);
    if ((await stat2(resolved)).isDirectory()) return resolved;
  } catch {
  }
}
async function directoryAt(base, ...parts) {
  const expected = path2.join(base, ...parts);
  const resolved = await directory(expected);
  if (resolved && path2.relative(expected, resolved) === "") return resolved;
}
async function regularFile(file) {
  return lstat(file).then((info) => info.isFile(), () => false);
}
async function sourceRoots(workspaceRoot, runtime) {
  const workspace = await realpath(workspaceRoot);
  if (!(await stat2(workspace)).isDirectory()) throw new Error("The workspace is not a directory");
  const home = homedir2();
  const cacheParent = path2.dirname(CACHE);
  const [canonicalHome, canonicalCacheParent, cache] = await Promise.all([directory(home), directory(cacheParent), directory(CACHE)]);
  const broad = [home, canonicalHome, cacheParent, canonicalCacheParent, CACHE, cache].filter((root) => root !== void 0);
  const roots = /* @__PURE__ */ new Set([workspace]);
  const safeRoot = (root) => path2.dirname(root) !== root && !broad.some((base) => inside(root, base));
  const add = (root) => {
    if (root && safeRoot(root)) roots.add(root);
  };
  const dependencyRoot = async (configured, fallback, ...parts) => {
    const base = await directory(configured && path2.isAbsolute(configured) ? configured : fallback);
    if (base) add(await directoryAt(base, ...parts));
  };
  await Promise.all([
    dependencyRoot(process.env.MAVEN_USER_HOME, path2.join(home, ".m2"), "repository"),
    dependencyRoot(process.env.GRADLE_USER_HOME, path2.join(home, ".gradle"), "caches", "modules-2", "files-2.1")
  ]);
  add(await directoryAt(workspace, "node_modules"));
  for (let parent = path2.dirname(workspace); safeRoot(parent); parent = path2.dirname(parent)) {
    if (await regularFile(path2.join(parent, "package.json")) || await regularFile(path2.join(parent, "pnpm-workspace.yaml"))) {
      add(await directoryAt(parent, "node_modules"));
    }
  }
  const addJdk = async (candidate) => {
    if (!candidate || !path2.isAbsolute(candidate)) return;
    const jdk = await directory(candidate);
    if (!jdk || !safeRoot(jdk) || roots.has(jdk)) return;
    if (!await stat2(path2.join(jdk, "bin", JAVA2)).then((info) => info.isFile(), () => false)) return;
    if (await regularFile(path2.join(jdk, "release")) || await regularFile(path2.join(jdk, "lib", "modules")) || await regularFile(path2.join(jdk, "jre", "lib", "rt.jar"))) add(jdk);
  };
  await Promise.all([addJdk(runtime?.projectJavaHome), addJdk(process.env.JAVA_HOME)]);
  if (runtime?.java) {
    const launchers = path2.isAbsolute(runtime.java) ? [runtime.java] : runtime.java === "java" ? (process.env.PATH ?? "").split(path2.delimiter).filter((entry) => path2.isAbsolute(entry)).map((entry) => path2.join(entry, JAVA2)) : [];
    for (const launcher of launchers) {
      const resolved = await realpath(launcher).catch(() => void 0);
      if (!resolved) continue;
      await addJdk(path2.dirname(path2.dirname(resolved)));
      break;
    }
  }
  if (cache && ![canonicalHome ?? home, canonicalCacheParent ?? cacheParent].some((base) => inside(cache, base))) {
    const managedJdk = await directoryAt(cache, "jdk-25");
    if (managedJdk) {
      const layouts = [""];
      for (const entry of await readdir2(managedJdk, { withFileTypes: true }).catch(() => [])) {
        if (entry.isDirectory()) layouts.push(entry.name);
      }
      for (const layout of layouts) {
        await addJdk(await directoryAt(managedJdk, layout));
        await addJdk(await directoryAt(managedJdk, layout, "Contents", "Home"));
      }
    }
    for (const entry of await readdir2(cache, { withFileTypes: true }).catch(() => [])) {
      if (entry.isDirectory() && /^web-runtime-[a-f0-9]{16}$/.test(entry.name) && await regularFile(path2.join(cache, entry.name, ".ready"))) {
        add(await directoryAt(cache, entry.name, "node_modules", "typescript", "lib"));
      }
    }
  }
  const here = path2.dirname(fileURLToPath(import.meta.url));
  if (!await regularFile(path2.join(here, "web-runtime.json"))) {
    const dist = await directory(path2.basename(here) === "dist" ? here : path2.resolve(here, "../dist"));
    if (dist) add(await directoryAt(dist, "web-runtime", "node_modules", "typescript", "lib"));
  }
  return [...roots];
}

// src/worker.ts
import path14 from "node:path";
import { fileURLToPath as fileURLToPath6, pathToFileURL as pathToFileURL5 } from "node:url";

// src/project.ts
import { existsSync as existsSync2 } from "node:fs";
import { realpath as realpath3 } from "node:fs/promises";
import path4 from "node:path";
import { pathToFileURL } from "node:url";

// src/library-source.ts
import { createHash as createHash2 } from "node:crypto";
import { appendFile, chmod, lstat as lstat2, mkdir as mkdir2, readFile as readFile2, realpath as realpath2, rm as rm2, writeFile } from "node:fs/promises";
import path3 from "node:path";
var LIBRARY_FOLDER = ".orcaj";
var LIBRARY_PATH = /[\\/]\.orcaj[\\/]sources[\\/]/;
function isLibrarySource(file) {
  return LIBRARY_PATH.test(file);
}
var safe = (name) => {
  const cleaned = name.replace(/[^A-Za-z0-9._$-]/g, "_").replace(/^\.+$/, "_");
  return cleaned.slice(0, 120) || "_";
};
function librarySourcePath(workspaceRoot, uri) {
  const base = path3.join(workspaceRoot, LIBRARY_FOLDER, "sources");
  let segments = [];
  try {
    segments = new URL(uri).pathname.split("/").filter(Boolean).map((part) => decodeURIComponent(part));
  } catch {
  }
  const hash = createHash2("sha256").update(uri).digest("hex").slice(0, 8);
  if (uri.startsWith("file:") || segments.length < 2) {
    const name2 = safe(segments.at(-1) ?? "source");
    return path3.join(base, "external", hash, /\.[A-Za-z]+$/.test(name2) ? name2 : `${name2}.java`);
  }
  const jar = safe(segments[0].split(/[\\/]/).pop() ?? "library");
  const folders = segments.slice(1, -1).flatMap((part) => part.split(".")).map(safe);
  const name = safe(segments.at(-1).replace(/\.class$/i, "")) + ".java";
  return path3.join(base, jar, ...folders, name);
}
var within = (root, target) => {
  const relative = path3.relative(root, target);
  return relative !== ".." && !relative.startsWith(`..${path3.sep}`) && !path3.isAbsolute(relative);
};
async function ensurePlainDirectory(root, directory2) {
  if (!within(root, directory2)) throw new Error("The sources folder is outside the workspace");
  let current = root;
  for (const part of path3.relative(root, directory2).split(path3.sep).filter(Boolean)) {
    current = path3.join(current, part);
    const info = await lstat2(current).catch(() => void 0);
    if (!info) await mkdir2(current);
    else if (info.isSymbolicLink() || !info.isDirectory()) throw new Error(`${current} is not a regular directory (symbolic link?); not writing there`);
  }
  if (!within(await realpath2(root), await realpath2(directory2))) throw new Error("The sources folder resolves outside the workspace");
}
async function writeLibrarySource(workspaceRoot, file, text) {
  await ensurePlainDirectory(workspaceRoot, path3.dirname(file));
  const existing = await lstat2(file).catch(() => void 0);
  if (existing?.isFile() && await readFile2(file, "utf8").then((current) => current === text, () => false)) return;
  if (existing) {
    if (existing.isFile()) await chmod(file, 438).catch(() => {
    });
    await rm2(file, { force: true });
  }
  await writeFile(file, text, { flag: "wx", mode: 292 });
}
var excluded = /* @__PURE__ */ new Set();
async function excludeFromGit(workspaceRoot) {
  if (excluded.has(workspaceRoot)) return;
  excluded.add(workspaceRoot);
  try {
    const { stdout } = await run("git", ["-C", workspaceRoot, "-c", "core.fsmonitor=false", "rev-parse", "--git-path", "info/exclude"], { timeout: 1e4 });
    const file = path3.resolve(workspaceRoot, stdout.trim());
    if ((await lstat2(file).catch(() => void 0))?.isSymbolicLink()) return;
    const current = await readFile2(file, "utf8").catch(() => "");
    if (current.split(/\r?\n/).some((line) => line.trim() === `${LIBRARY_FOLDER}/`)) return;
    await mkdir2(path3.dirname(file), { recursive: true });
    await appendFile(file, `${current && !current.endsWith("\n") ? "\n" : ""}${LIBRARY_FOLDER}/
`);
  } catch {
  }
}

// src/languages.ts
var sourceExtensions = ["java", "vue", "ts", "tsx", "mts", "cts", "js", "jsx", "mjs", "cjs"];
function languageForPath(file) {
  const extension = file.split("?")[0].split(".").pop()?.toLowerCase();
  if (extension === "vue" || extension === "java" || extension === "tsx" || extension === "jsx" || extension === "json" || extension === "html" || extension === "css" || extension === "scss" || extension === "sass") return extension;
  if (extension === "js" || extension === "mjs" || extension === "cjs") return "javascript";
  if (extension === "ts" || extension === "mts" || extension === "cts") return "typescript";
  return "text";
}
function lspLanguage(file) {
  const language = languageForPath(file);
  return language === "tsx" ? "typescriptreact" : language === "jsx" ? "javascriptreact" : language;
}

// src/project.ts
function bundled(...parts) {
  const marker = ".app/Contents/";
  const at = process.execPath.indexOf(marker);
  if (at < 0) return;
  const file = path4.join(process.execPath.slice(0, at + marker.length), "Resources", ...parts);
  return existsSync2(file) ? file : void 0;
}
function orcaResources() {
  const cli = process.platform === "win32" ? "orca.exe" : "orca";
  const beside = path4.join(path4.dirname(process.execPath), "resources");
  if (existsSync2(path4.join(beside, "bin", cli))) return beside;
  for (const directory2 of (process.env.PATH ?? "").split(path4.delimiter).filter(Boolean)) {
    if (path4.basename(directory2).toLowerCase() === "bin" && existsSync2(path4.join(directory2, cli))) return path4.resolve(directory2, "..");
  }
}
var CLI_ENV = withProfile(process.env);
var RESOURCES = orcaResources();
var EXE = process.platform === "win32" ? ".exe" : "";
var CLI = bundled("bin", "orca") ?? (RESOURCES ? path4.join(RESOURCES, "bin", `orca${EXE}`) : "orca");
var RG = bundled("ripgrep", `${process.platform}-${process.arch}`, "rg") ?? (() => {
  const file = RESOURCES && path4.join(RESOURCES, "ripgrep", `${process.platform}-${process.arch}`, `rg${EXE}`);
  return file && existsSync2(file) ? file : "rg";
})();
async function activeWorkspace() {
  const { stdout } = await run(CLI, ["worktree", "ps", "--limit", "10000", "--json"], { timeout: 12e3, maxBuffer: 16 * 1024 * 1024, env: CLI_ENV });
  const response = JSON.parse(stdout);
  if (!response.ok) throw new Error(response.error?.message ?? "Could not read the Orca workspace");
  const active = response.result.worktrees.filter((row2) => row2.isActive);
  if (active.length !== 1) throw new Error("First select the workspace of the current project in Orca");
  const row = active[0];
  if (row.hostId && row.hostId !== "local" || row.address?.environment !== "local") throw new Error("Code navigation only works with local workspaces");
  if (!row.address?.worktree) throw new Error("The current workspace address is unavailable");
  return { root: await realpath3(row.path), selector: row.address.worktree };
}
function sourceIdentity(text) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\r\n]*/g, "");
  const packageName = clean.match(/^\s*package\s+([\w.]+)\s*;/m)?.[1] ?? "";
  const names = [...clean.matchAll(/^\s*(?:(?:public|abstract|final|sealed|non-sealed|static|strictfp)\s+)*(?:class|interface|enum|record|@interface)\s+([\w$]+)/gm)].map((match) => match[1]);
  return { packageName, names };
}
var SOURCE_EXCLUSIONS = "!**/{.git,node_modules,.gradle,.idea,target,build,dist,.nuxt,.next,coverage}/**";
async function sourceFiles(root, extensions = sourceExtensions) {
  return listSourcePaths(["--files", ...extensions.flatMap((extension) => ["-g", `*.${extension}`])], root);
}
async function grepFiles(root, pattern, extension, signal) {
  return listSourcePaths(["--files-with-matches", "--max-filesize", String(MAX_SOURCE_BYTES), "-g", `*.${extension}`, "--iglob", `!**/${LIBRARY_FOLDER}/**`, "-e", pattern], root, signal);
}
async function listSourcePaths(args, root, signal) {
  const { stdout } = await run(RG, ["--no-config", "--null", "--hidden", ...args, "-g", SOURCE_EXCLUSIONS, "--", root], { signal, timeout: 15e3, maxBuffer: 16 * 1024 * 1024 }).catch((error) => {
    if (error.code === 1) return { stdout: "" };
    throw error;
  });
  return stdout.split("\0").filter(Boolean);
}
async function matchDocument(root, text, exactOnly = false) {
  const identity = sourceIdentity(text);
  const java = /^\s*(?:package\s+[\w.]+\s*;|import\s+(?:static\s+)?[\w.*]+\s*;|public\s+(?:(?:abstract|final|sealed)\s+)*(?:class|interface|enum|record)\s)/m.test(text);
  const canonicalRoot = await realpath3(root);
  const roots = [canonicalRoot];
  const files = await sourceFiles(canonicalRoot);
  if (files.length > 5e4) throw new Error("The workspace has too many source files; open a specific project and try again");
  const named = java && identity.names.length ? files.filter((file) => file.endsWith(".java") && identity.names.includes(path4.basename(file, ".java"))) : files;
  const candidates = named.length ? named : files;
  const exact = [];
  const semantic = [];
  const similar = [];
  const wanted = text.replace(/\r\n/g, "\n");
  const lines = !exactOnly && text.length > 80 ? new Set(wanted.split("\n").map((line) => line.trim()).filter(Boolean)) : void 0;
  for (const file of candidates) {
    const candidate = await readSourceDocument(file, roots).catch(() => void 0);
    if (!candidate) continue;
    const { path: canonical, text: source2 } = candidate;
    if (source2.replace(/\r\n/g, "\n") === wanted) exact.push(canonical);
    else if (exactOnly || isLibrarySource(canonical)) continue;
    else if (java && identity.names.length && canonical.endsWith(".java")) {
      const other = sourceIdentity(source2);
      if (other.packageName === identity.packageName && other.names.some((name) => identity.names.includes(name))) semantic.push(canonical);
    } else if (lines) {
      const otherLines = new Set(source2.split(/\r?\n/).map((line) => line.trim()).filter(Boolean));
      const common = [...lines].filter((line) => otherLines.has(line)).length;
      const score = common / Math.max(lines.size, otherLines.size, 1);
      if (score >= 0.8 && Math.min(text.length, source2.length) / Math.max(text.length, source2.length) > 0.7) similar.push({ path: canonical, score });
    }
  }
  const best = Math.max(...similar.map((item) => item.score));
  return [...new Set(exactOnly ? exact : exact.length ? exact : semantic.length ? semantic : similar.filter((item) => item.score >= best - 0.02).map((item) => item.path))].sort();
}
async function projectRoot(file, workspaceRoot) {
  let current = path4.dirname(file);
  let result;
  while (inside(workspaceRoot, current)) {
    if (languageForPath(file) !== "java" && ["tsconfig.json", "jsconfig.json", "package.json"].some((name) => existsSync2(path4.join(current, name)))) return current;
    const buildFile = ["pom.xml", "build.gradle", "build.gradle.kts", "settings.gradle", "settings.gradle.kts"].find((name) => existsSync2(path4.join(current, name)));
    if (buildFile) result = current;
    if (current === workspaceRoot) break;
    const parent = path4.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return result ?? workspaceRoot;
}
async function documentContext(file, workspace) {
  const canonical = await realpath3(file);
  if (!inside(workspace.root, canonical) || !sourceExtensions.includes(path4.extname(canonical).slice(1))) throw new Error("Choose a Java, Vue or JS/TS file inside the current workspace");
  return { uri: pathToFileURL(canonical).href, path: canonical, root: await projectRoot(canonical, workspace.root), workspace };
}

// src/language-server.ts
var import_node2 = __toESM(require_node(), 1);
import { spawn as spawn2 } from "node:child_process";
import { createHash as createHash4 } from "node:crypto";
import { cp, mkdir as mkdir4, readdir as readdir4, stat as stat4 } from "node:fs/promises";
import path6 from "node:path";
import { pathToFileURL as pathToFileURL2 } from "node:url";

// src/jdtls-daemon.ts
var import_node = __toESM(require_node(), 1);
import { spawn } from "node:child_process";
import { createHash as createHash3, randomBytes } from "node:crypto";
import { existsSync as existsSync3 } from "node:fs";
import { mkdir as mkdir3, readFile as readFile3, readdir as readdir3, rm as rm3, stat as stat3, utimes, writeFile as writeFile2 } from "node:fs/promises";
import { connect } from "node:net";
import path5 from "node:path";
import { fileURLToPath as fileURLToPath2 } from "node:url";
var PROTOCOL = 2;
var IDLE_MS = 8 * 60 * 6e4;
var MAX_BROKERS = 3;
var DAEMONS = path5.join(CACHE, "daemons");
function brokerScript() {
  const file = path5.join(path5.dirname(fileURLToPath2(import.meta.url)), "jdtls-broker.mjs");
  return existsSync3(file) ? file : void 0;
}
function pipePath(key, platform = process.platform) {
  return platform === "win32" ? `\\\\.\\pipe\\orcaj-jdtls-${key}` : path5.join(DAEMONS, `${key}.sock`);
}
function fingerprint(launch) {
  const env = Object.entries(launch.env).filter(([, value]) => value !== void 0).sort(([a], [b]) => a.localeCompare(b));
  return createHash3("sha256").update(JSON.stringify({ PROTOCOL, java: launch.java, args: launch.args, cwd: launch.cwd, env })).digest("hex").slice(0, 32);
}
function tryConnect(pipe, timeoutMs) {
  return new Promise((resolve) => {
    const socket = connect(pipe);
    const done = (value) => {
      clearTimeout(timer);
      socket.removeAllListeners("error");
      resolve(value);
    };
    const timer = setTimeout(() => {
      socket.destroy();
      done(void 0);
    }, timeoutMs);
    socket.once("connect", () => done(socket));
    socket.once("error", () => {
      socket.destroy();
      done(void 0);
    });
  });
}
async function projectToken(file) {
  const existing = await readFile3(file, "utf8").then((text) => text.trim(), () => "");
  if (/^[a-f0-9]{64}$/.test(existing)) return existing;
  const token = randomBytes(32).toString("hex");
  await writeFile2(file, token, { mode: 384 });
  return token;
}
async function stopBroker(key, timeoutMs = 1e4) {
  const pipe = pipePath(key);
  const socket = await tryConnect(pipe, 1e3);
  if (!socket) return;
  const token = await readFile3(path5.join(DAEMONS, `${key}.token`), "utf8").then((text) => text.trim(), () => "");
  const spec = await readFile3(path5.join(DAEMONS, `${key}.json`), "utf8").then((text) => JSON.parse(text), () => ({}));
  const writer = new import_node.StreamMessageWriter(socket);
  await writer.write({ jsonrpc: "2.0", method: "orcaj/hello", params: { token, fingerprint: spec.fingerprint } }).catch(() => {
  });
  await writer.write({ jsonrpc: "2.0", method: "orcaj/terminate" }).catch(() => {
  });
  socket.end();
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const probe = await tryConnect(pipe, 500);
    if (!probe) return;
    probe.destroy();
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
}
async function trimBrokers(keep) {
  const specs = (await readdir3(DAEMONS).catch(() => [])).filter((name) => name.endsWith(".json"));
  const alive = [];
  for (const name of specs) {
    const key = name.slice(0, -5);
    if (key === keep) continue;
    const socket = await tryConnect(pipePath(key), 500);
    if (!socket) continue;
    socket.destroy();
    alive.push({ key, used: (await stat3(path5.join(DAEMONS, name)).catch(() => void 0))?.mtimeMs ?? 0 });
  }
  alive.sort((a, b) => a.used - b.used);
  while (alive.length >= MAX_BROKERS) await stopBroker(alive.shift().key);
}
async function openDaemon(key, launch, log) {
  const script = brokerScript();
  if (!script) throw new Error("broker not built");
  await mkdir3(DAEMONS, { recursive: true });
  const pipe = pipePath(key);
  const specFile = path5.join(DAEMONS, `${key}.json`);
  const logFile = path5.join(DAEMONS, `${key}.log`);
  const tokenFile = path5.join(DAEMONS, `${key}.token`);
  const token = await projectToken(tokenFile);
  const wanted = fingerprint(launch);
  const running = await readFile3(specFile, "utf8").then((text) => JSON.parse(text).fingerprint, () => void 0);
  let socket = await tryConnect(pipe, 1e3);
  if (socket && running !== wanted) {
    log("Java server settings changed; restarting the shared Java server");
    socket.destroy();
    await stopBroker(key);
    socket = void 0;
  }
  if (socket) {
    await utimes(specFile, /* @__PURE__ */ new Date(), /* @__PURE__ */ new Date()).catch(() => {
    });
    return { socket, token, fingerprint: wanted, reused: true, logFile };
  }
  await trimBrokers(key);
  if (process.platform !== "win32") await rm3(pipe, { force: true });
  await writeFile2(specFile, JSON.stringify({ java: launch.java, args: launch.args, cwd: launch.cwd, pipe, tokenFile, fingerprint: wanted, idleMs: IDLE_MS, logFile }));
  const child = spawn(process.execPath, [script, specFile], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
    cwd: launch.cwd,
    env: { ...launch.env, ...process.versions.electron ? { ELECTRON_RUN_AS_NODE: "1" } : {} }
  });
  child.unref();
  log(`Started a shared Java server (broker ${child.pid}); it stays alive between sessions`);
  const deadline = Date.now() + 3e4;
  while (Date.now() < deadline) {
    socket = await tryConnect(pipe, 1e3);
    if (socket) return { socket, token, fingerprint: wanted, reused: false, logFile };
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`the shared Java server did not start; see ${logFile}`);
}

// src/types.ts
var SESSION_LOST = "Lost the connection to the service (it restarted); reconnecting\u2026";
function errorMessage(error) {
  if (!(error instanceof Error)) return String(error);
  if ("cmd" in error || "stdout" in error || "stderr" in error) {
    if ("killed" in error && error.killed) return "The external command timed out";
    const code = "code" in error ? error.code : void 0;
    return typeof code === "number" || code === "ENOENT" ? `External command failed (${code})` : "External command failed";
  }
  return error.message;
}
function documentUri(raw) {
  return raw.replace(/^file:\/\/\/([a-z])(?:%3a|:)\//i, (_, drive) => `file:///${drive.toUpperCase()}:/`);
}
function normalizeLocations(value) {
  if (!value) return [];
  const items = Array.isArray(value) ? value : [value];
  const unique = /* @__PURE__ */ new Map();
  for (const item of items) {
    const raw = item.targetUri ?? item.uri;
    const range = item.targetSelectionRange ?? item.range ?? item.targetRange;
    if (typeof raw !== "string" || !range?.start || !range?.end) continue;
    const uri = documentUri(raw);
    const key = `${uri}:${range.start.line}:${range.start.character}:${range.end.line}:${range.end.character}`;
    unique.set(key, { uri, range, label: decodeURIComponent(uri.split("/").pop()?.split("?")[0] ?? uri) });
  }
  return [...unique.values()];
}

// src/symbols.ts
var KINDS = { 2: "module", 3: "namespace", 5: "class", 6: "method", 7: "property", 8: "field", 9: "constructor", 10: "enum", 11: "interface", 12: "function", 13: "variable", 14: "constant", 22: "enum member", 23: "struct", 26: "type parameter" };
var SKIPPED = /* @__PURE__ */ new Set([13, 15, 16, 17, 18, 19, 20, 21, 24, 25, 26]);
function flattenSymbols(uri, value) {
  const out = [];
  const visit = (symbol, parents) => {
    const range = symbol.selectionRange ?? symbol.location?.range ?? symbol.range;
    if (range && !SKIPPED.has(symbol.kind) && (!symbol.location || documentUri(symbol.location.uri) === uri)) {
      const container = symbol.containerName ? [symbol.containerName] : parents;
      out.push({ uri, range, label: KINDS[symbol.kind] ?? "symbol", symbol: symbol.name, signature: symbol.detail ?? "", packageName: container.join("."), source: "project" });
    }
    for (const child of symbol.children ?? []) visit(child, [...parents, symbol.name]);
  };
  if (Array.isArray(value)) for (const symbol of value) visit(symbol, []);
  return out.sort((a, b) => a.range.start.line - b.range.start.line || a.range.start.character - b.range.start.character);
}
function callerTargets(value) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const call of value) {
    const from = call.from;
    if (!from?.uri || !from.selectionRange) continue;
    const decodedName = decodeURIComponent(from.uri.split("/").pop()?.split("?")[0] ?? from.uri);
    out.push({ uri: documentUri(from.uri), range: call.fromRanges?.[0] ?? from.selectionRange, label: decodedName, symbol: from.name, signature: from.detail ?? "" });
  }
  return out;
}

// src/semantic.ts
var tokenTypes = ["namespace", "type", "class", "enum", "interface", "struct", "typeParameter", "parameter", "variable", "property", "enumMember", "event", "function", "method", "macro", "keyword", "modifier", "comment", "string", "number", "regexp", "operator", "decorator"];
var tokenModifiers = ["declaration", "definition", "readonly", "static", "deprecated", "abstract", "async", "modification", "documentation", "defaultLibrary"];
function decodeSemanticTokens(text, data, legend) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
  const spans = [];
  let line = 0, character = 0;
  for (let i = 0; i + 4 < data.length; i += 5) {
    const [deltaLine, deltaCharacter, length, index, flags] = data.slice(i, i + 5);
    if (![deltaLine, deltaCharacter, length, index, flags].every((n) => Number.isInteger(n) && n >= 0)) continue;
    line += deltaLine;
    character = deltaLine ? deltaCharacter : character + deltaCharacter;
    if (line >= starts.length || !length) continue;
    const from = starts[line] + character;
    const end = (starts[line + 1] ?? text.length + 1) - 1;
    if (from + length > end) continue;
    const has = (name) => {
      const at = legend.tokenModifiers.indexOf(name);
      return at >= 0 && at < 31 && !!(flags & 1 << at);
    };
    const type = legend.tokenTypes[index];
    const kind = ["type", "class", "interface", "enum", "struct", "typeParameter", "record"].includes(type) ? "type" : ["method", "function", "annotationMember"].includes(type) ? "method" : ["decorator", "annotation"].includes(type) ? "annotation" : type === "enumMember" || has("readonly") && has("static") ? "constant" : type === "property" || type === "field" ? "field" : type === "parameter" || type === "recordComponent" ? "parameter" : type === "variable" ? "variable" : ["keyword", "modifier"].includes(type) ? "keyword" : ["string", "number", "comment"].includes(type) ? type : void 0;
    if (kind) spans.push({ from, to: from + length, kind, ...has("static") ? { static: true } : {}, ...has("deprecated") ? { deprecated: true } : {} });
  }
  return spans;
}

// src/language-server.ts
var DEFAULT_JVM = ["-Xmx1G", "-Xms256m", "-XX:+UseParallelGC", "-XX:GCTimeRatio=4", "-XX:AdaptiveSizePolicyWeight=90", "-Dsun.zip.disableMemoryMapping=true"];
var LanguageServer = class {
  constructor(root, runtime, progress, log = () => {
  }, tuning = {}) {
    this.root = root;
    this.runtime = runtime;
    this.progress = progress;
    this.log = log;
    this.tuning = tuning;
  }
  connection;
  child;
  socket;
  daemonLog;
  ready;
  documents = /* @__PURE__ */ new Map();
  queue = Promise.resolve();
  initialization;
  resolveInitialized;
  stderr = "";
  stopped = false;
  serviceReady = false;
  /** When JDT LS last reported progress (importing, building, indexing). Right after an abrupt stop it recompiles everything and answers "nothing" meanwhile. */
  lastActivity = 0;
  semanticLegend;
  readySignal;
  start() {
    if (this.stopped) return Promise.reject(new Error("The Java language service stopped; please try again"));
    return this.ready ??= this.launch();
  }
  async launch() {
    const workspace = path6.join(CACHE, "workspaces", createHash4("sha256").update(this.root).digest("hex").slice(0, 24));
    await mkdir4(workspace, { recursive: true });
    const plugins = await readdir4(path6.join(this.runtime.server, "plugins"));
    const launcher = plugins.find((file) => /^org\.eclipse\.equinox\.launcher_[^/]+\.jar$/.test(file));
    if (!launcher) throw new Error("JDT LS is missing its launcher component");
    const platform = process.platform === "darwin" ? "mac" : process.platform === "win32" ? "win" : "linux";
    const configNames = process.arch === "arm64" ? [`config_${platform}_arm`, `config_${platform}`] : [`config_${platform}`];
    let template;
    for (const name of configNames) {
      const location = path6.join(this.runtime.server, name);
      if (await stat4(location).then((s) => s.isDirectory(), () => false)) {
        template = location;
        break;
      }
    }
    if (!template) throw new Error("JDT LS is missing the configuration for this platform");
    const config = path6.join(workspace, "configuration");
    await cp(template, config, { recursive: true, force: false });
    const args = ["-Declipse.application=org.eclipse.jdt.ls.core.id1", "-Dosgi.bundles.defaultStartLevel=4", "-Declipse.product=org.eclipse.jdt.ls.core.product", "-Djava.import.generatesMetadataFilesAtProjectRoot=false", "-Dlog.level=WARNING", "-Dfile.encoding=UTF-8", ...this.tuning.jvm ?? DEFAULT_JVM, "--add-modules=ALL-SYSTEM", "--add-opens", "java.base/java.util=ALL-UNNAMED", "--add-opens", "java.base/java.lang=ALL-UNNAMED"];
    const lombok = plugins.find((name) => /lombok.*\.jar$/i.test(name));
    if (this.runtime.lombok) args.push(`-javaagent:${this.runtime.lombok}`);
    else if (lombok) args.push(`-javaagent:${path6.join(this.runtime.server, "plugins", lombok)}`);
    args.push("-jar", path6.join(this.runtime.server, "plugins", launcher), "-configuration", config, "-data", path6.join(workspace, "data"));
    const launch = { java: this.runtime.java, args, cwd: this.root, env: withProfile(childEnv(this.runtime.extraEnv)) };
    let daemon;
    if (this.tuning.shared !== false && brokerScript()) {
      try {
        daemon = await openDaemon(path6.basename(workspace), launch, this.log);
      } catch (error) {
        this.log(`Shared Java server unavailable, starting a private one: ${error instanceof Error ? error.message : error}`);
      }
    }
    let connection;
    if (daemon) {
      this.socket = daemon.socket;
      this.daemonLog = daemon.logFile;
      this.progress(daemon.reused ? "Reconnecting to the running Java server\u2026" : "Starting the Java analysis service\u2026");
      connection = (0, import_node2.createMessageConnection)(new import_node2.StreamMessageReader(daemon.socket), new import_node2.StreamMessageWriter(daemon.socket));
      daemon.socket.on("close", () => {
        this.log("Connection to the shared Java server closed");
        this.stopped = true;
        connection.dispose();
        this.resolveInitialized?.();
      });
      connection.onNotification("orcaj/mismatch", () => this.log("The shared Java server had other settings; it is restarting"));
    } else {
      this.progress("Starting the Java analysis service\u2026");
      const child = spawn2(this.runtime.java, args, { cwd: this.root, env: launch.env, stdio: "pipe" });
      this.child = child;
      child.stderr.on("data", (chunk) => {
        this.stderr = (this.stderr + String(chunk)).slice(-6e3);
      });
      connection = (0, import_node2.createMessageConnection)(new import_node2.StreamMessageReader(child.stdout), new import_node2.StreamMessageWriter(child.stdin));
      child.on("error", (error) => {
        this.log(error.message);
        connection.dispose();
        this.stopped = true;
        this.resolveInitialized?.();
      });
      child.on("exit", (code) => {
        this.log(`JDT LS exited: ${code ?? "signal"} ${this.stderr}`);
        this.stopped = true;
        connection.dispose();
        this.resolveInitialized?.();
      });
    }
    this.connection = connection;
    connection.onError((error) => this.log(String(error)));
    connection.onRequest("workspace/configuration", (params) => params.items.map((item) => item.section === "java" ? this.javaSettings() : null));
    connection.onRequest("client/registerCapability", () => null);
    connection.onRequest("client/unregisterCapability", () => null);
    connection.onRequest("window/workDoneProgress/create", () => null);
    connection.onRequest("window/showMessageRequest", () => null);
    connection.onNotification("window/logMessage", (params) => this.log(params.message));
    connection.onNotification("window/showMessage", (params) => this.progress(params.message));
    this.initialization = new Promise((resolve) => {
      this.resolveInitialized = resolve;
    });
    this.readySignal = this.initialization;
    connection.onNotification("language/status", (status) => {
      if (status.type === "ServiceReady") {
        this.serviceReady = true;
        this.resolveInitialized?.();
        this.progress("Java analysis ready");
      } else this.progress(status.message || "Analyzing the Java project\u2026");
    });
    connection.onNotification("$/progress", (params) => {
      this.lastActivity = Date.now();
      const message = params.value?.message ?? params.value?.title;
      if (message) this.progress(message);
    });
    connection.onNotification("language/progressReport", (params) => {
      this.lastActivity = Date.now();
      if (params.subTask || params.task) this.progress(params.subTask || params.task);
    });
    connection.listen();
    if (daemon) await connection.sendNotification("orcaj/hello", { token: daemon.token, fingerprint: daemon.fingerprint });
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), 12e4);
    try {
      const initialized = await this.request("initialize", {
        processId: process.pid,
        clientInfo: { name: "JumpFin", version: "0.6.0" },
        rootUri: pathToFileURL2(this.root).href,
        workspaceFolders: [{ uri: pathToFileURL2(this.root).href, name: path6.basename(this.root) }],
        capabilities: {
          workspace: { configuration: true, workspaceFolders: true },
          textDocument: {
            synchronization: { didSave: true },
            definition: { linkSupport: true },
            implementation: { linkSupport: true },
            references: {},
            documentSymbol: { hierarchicalDocumentSymbolSupport: true },
            callHierarchy: {},
            semanticTokens: { requests: { full: true, range: false }, tokenTypes, tokenModifiers, formats: ["relative"], multilineTokenSupport: false, overlappingTokenSupport: false }
          },
          window: { workDoneProgress: true },
          general: { positionEncodings: ["utf-16"] }
        },
        initializationOptions: { settings: { java: this.javaSettings() }, extendedClientCapabilities: { classFileContentsSupport: true, progressReportProvider: true } }
      }, timeout.signal);
      this.semanticLegend = initialized.capabilities?.semanticTokensProvider?.legend;
      await connection.sendNotification("initialized", {});
      await connection.sendNotification("workspace/didChangeConfiguration", { settings: { java: this.javaSettings() } });
    } catch (error) {
      this.dispose();
      throw new Error(`Failed to start the Java analysis service: ${error instanceof Error ? error.message : error}`);
    } finally {
      clearTimeout(timer);
    }
  }
  javaSettings() {
    return {
      home: this.runtime.projectJavaHome,
      configuration: { updateBuildConfiguration: "automatic", ...this.runtime.projectJavaHome ? { runtimes: [{ name: this.runtime.projectJavaName ?? "JavaSE-1.8", path: this.runtime.projectJavaHome, default: true }] } : {} },
      import: { maven: { enabled: true }, gradle: { enabled: true }, generatesMetadataFilesAtProjectRoot: false, exclusions: ["**/node_modules/**", "**/.git/**"] },
      maven: { downloadSources: this.tuning.downloadSources ?? true },
      // Navigation needs JDT's model and index, not compiled classes (Lombok still resolves). Building made every start recompile
      // the whole project (55 s of churn vs 16 s) and wrote class files into the project's target/ folders.
      autobuild: { enabled: this.tuning.autobuild ?? false },
      referencesCodeLens: { enabled: false },
      implementationCodeLens: { enabled: false }
    };
  }
  async request(method, params, signal) {
    if (!this.connection || this.stopped) throw new Error(`The Java analysis service is unavailable${this.stderr ? `: ${this.stderr.slice(-500)}` : this.daemonLog ? ` (details in ${this.daemonLog})` : ""}`);
    const cancellation = new import_node2.CancellationTokenSource();
    const abort = () => cancellation.cancel();
    if (signal?.aborted) throw new Error("Request cancelled");
    signal?.addEventListener("abort", abort, { once: true });
    try {
      return await this.connection.sendRequest(method, params, cancellation.token);
    } finally {
      signal?.removeEventListener("abort", abort);
      cancellation.dispose();
    }
  }
  async sync(uri, text) {
    await this.start();
    const action = this.queue.then(async () => {
      const old = this.documents.get(uri);
      if (old?.text === text) return;
      const version = (old?.version ?? 0) + 1;
      if (!old) await this.connection.sendNotification("textDocument/didOpen", { textDocument: { uri, languageId: "java", version, text } });
      else await this.connection.sendNotification("textDocument/didChange", { textDocument: { uri, version }, contentChanges: [{ text }] });
      this.documents.set(uri, { text, version });
    });
    this.queue = action.catch(() => {
    });
    return action;
  }
  async navigate(uri, text, position, kind, signal) {
    await this.sync(uri, text);
    const params = { textDocument: { uri }, position, ...kind === "references" ? { context: { includeDeclaration: false } } : {} };
    let targets = normalizeLocations(await this.request(`textDocument/${kind}`, params, signal));
    if (!targets.length && this.initialization) {
      this.progress("Finishing project analysis, please wait\u2026");
      const imported = this.initialization;
      this.initialization = void 0;
      const timeout = new Promise((resolve) => {
        const timer = setTimeout(resolve, 3e4);
        timer.unref();
      });
      await Promise.race([imported, timeout]);
      if (signal?.aborted) throw new Error("Request cancelled");
      targets = normalizeLocations(await this.request(`textDocument/${kind}`, params, signal));
    }
    if (!targets.length && this.busy()) {
      this.progress("The project is being rebuilt; waiting for it to finish before resolving\u2026");
      await this.untilQuiet(signal, 9e4);
      if (signal?.aborted) throw new Error("Request cancelled");
      targets = normalizeLocations(await this.request(`textDocument/${kind}`, params, signal));
    }
    return targets;
  }
  async symbols(uri, text, signal) {
    await this.sync(uri, text);
    if (!this.serviceReady) await Promise.race([this.whenReady(), new Promise((resolve) => {
      const timer = setTimeout(resolve, 3e4);
      timer.unref();
    })]);
    return flattenSymbols(uri, await this.request("textDocument/documentSymbol", { textDocument: { uri } }, signal));
  }
  async incomingCalls(uri, text, position, signal) {
    await this.sync(uri, text);
    const items = await this.request("textDocument/prepareCallHierarchy", { textDocument: { uri }, position }, signal);
    if (!items?.length) return [];
    return callerTargets(await this.request("callHierarchy/incomingCalls", { item: items[0] }, signal));
  }
  busy() {
    return Date.now() - this.lastActivity < 3e3;
  }
  async untilQuiet(signal, maxMs) {
    const deadline = Date.now() + maxMs;
    while (this.busy() && !this.stopped && !signal?.aborted && Date.now() < deadline) await new Promise((resolve) => {
      const timer = setTimeout(resolve, 500);
      timer.unref();
    });
  }
  async virtualText(uri, signal) {
    await this.start();
    try {
      const result = await this.request("workspace/textDocumentContent", { uri }, signal);
      return result.text;
    } catch (error) {
      if (signal?.aborted) throw error;
      return this.request("java/classFileContents", { uri }, signal);
    }
  }
  async semanticTokens(uri, text, signal) {
    await this.sync(uri, text);
    if (!this.semanticLegend) return [];
    if (this.initialization) await new Promise((resolve, reject) => {
      const finish = (error) => {
        clearTimeout(timer);
        signal?.removeEventListener("abort", abort);
        error ? reject(error) : resolve();
      };
      const abort = () => finish(new Error("Request cancelled"));
      const timer = setTimeout(() => finish(), 3e4);
      timer.unref();
      if (signal?.aborted) {
        abort();
        return;
      }
      signal?.addEventListener("abort", abort, { once: true });
      void this.initialization.then(() => finish());
    });
    const result = await this.request("textDocument/semanticTokens/full", { textDocument: { uri } }, signal);
    return result?.data ? decodeSemanticTokens(text, result.data, this.semanticLegend).slice(0, 2e4) : [];
  }
  async close(uri) {
    if (!this.documents.delete(uri) || this.stopped) return;
    await this.connection?.sendNotification("textDocument/didClose", { textDocument: { uri } });
  }
  get healthy() {
    return !this.stopped;
  }
  get analysisReady() {
    return this.serviceReady && !this.stopped;
  }
  async whenReady() {
    await this.start();
    await this.readySignal;
  }
  /** Stops the Java server itself, shared or not (Reconnect, changed settings); `dispose()` only leaves a shared one. */
  async terminate() {
    if (this.socket && !this.stopped) await this.connection?.sendNotification("orcaj/terminate").catch(() => {
    });
    this.dispose();
  }
  dispose() {
    this.stopped = true;
    this.resolveInitialized?.();
    this.connection?.dispose();
    this.socket?.destroy();
    this.child?.kill();
    const child = this.child;
    const kill = setTimeout(() => {
      if (child && child.exitCode === null) child.kill("SIGKILL");
    }, 3e3);
    kill.unref();
    this.documents.clear();
  }
};

// src/web-language-server.ts
var import_node3 = __toESM(require_node(), 1);
import { spawn as spawn3 } from "node:child_process";
import { existsSync as existsSync5, statSync, watch } from "node:fs";
import path8 from "node:path";
import { pathToFileURL as pathToFileURL3 } from "node:url";
import { createRequire as createRuntimeRequire } from "node:module";

// src/web-runtime.ts
import { createHash as createHash5, randomUUID as randomUUID2 } from "node:crypto";
import { existsSync as existsSync4 } from "node:fs";
import { cp as cp2, mkdir as mkdir5, open as open2, readdir as readdir5, readFile as readFile4, rename as rename2, rm as rm4, writeFile as writeFile3 } from "node:fs/promises";
import path7 from "node:path";
import { fileURLToPath as fileURLToPath3 } from "node:url";
var MAX_TARBALL = 100 * 1024 * 1024;
var PARALLEL = 6;
function isPortablePath(relative) {
  return typeof relative === "string" && !/[\\:\x00-\x1f<>"|?*]/.test(relative) && relative.split("/").every((part) => part.length > 0 && !/[. ]$/.test(part) && !/^(?:con|prn|aux|nul|conin\$|conout\$|com[1-9¹²³]|lpt[1-9¹²³]) *(?:\.|$)/i.test(part));
}
function validateManifest(manifest) {
  if (typeof manifest !== "object" || manifest === null || !("packages" in manifest) || !Array.isArray(manifest.packages) || !("bundled" in manifest) || !Array.isArray(manifest.bundled)) {
    throw new Error("Invalid web runtime manifest");
  }
  const packages = manifest.packages;
  for (const entry of packages) {
    if (typeof entry !== "object" || entry === null || !("path" in entry)) throw new Error("Invalid web runtime entry");
    const relative = entry.path;
    if (!isPortablePath(relative) || !("name" in entry) || typeof entry.name !== "string" || !("version" in entry) || typeof entry.version !== "string" || !("url" in entry) || typeof entry.url !== "string" || !entry.url.startsWith("https://registry.npmjs.org/") || !("integrity" in entry) || typeof entry.integrity !== "string" || !/^sha512-[A-Za-z0-9+/=]+$/.test(entry.integrity)) {
      throw new Error(`Invalid web runtime entry: ${typeof relative === "string" ? JSON.stringify(relative) : "(invalid path)"}`);
    }
  }
  const bundled2 = manifest.bundled;
  for (const relative of bundled2) {
    if (!isPortablePath(relative)) throw new Error("Invalid bundled web runtime path");
  }
}
var preparing;
function webRuntimeModules(progress = () => {
}) {
  return preparing ??= locate(progress).catch((error) => {
    preparing = void 0;
    throw error;
  });
}
async function writeVerifiedTarball(entry, response, archive, { signal, maxBytes = MAX_TARBALL } = {}) {
  const { body } = response;
  if (!response.ok || !body) {
    await body?.cancel().catch(() => {
    });
    throw new Error(`Download failed (HTTP ${response.status}): ${entry.url}`);
  }
  if (Number(response.headers.get("content-length")) > maxBytes) {
    await body.cancel().catch(() => {
    });
    throw new Error(`Package too large: ${entry.name}`);
  }
  const hash = createHash5("sha512");
  let received = 0;
  const output = await open2(archive, "wx").catch(async (error) => {
    await body.cancel().catch(() => {
    });
    throw error;
  });
  try {
    await body.pipeTo(new WritableStream({
      async write(chunk) {
        received += chunk.byteLength;
        if (received > maxBytes) throw new Error(`Package too large: ${entry.name}`);
        hash.update(chunk);
        await output.writeFile(chunk);
      }
    }), { signal }).finally(() => output.close());
    if (`sha512-${hash.digest("base64")}` !== entry.integrity) {
      throw new Error(`Checksum mismatch for ${entry.name}@${entry.version}; download refused`);
    }
  } catch (error) {
    await rm4(archive, { force: true });
    throw error;
  }
}
async function install(entry, modules, scratch) {
  const work = path7.join(scratch, randomUUID2());
  await mkdir5(work);
  try {
    const archive = path7.join(work, "package.tgz");
    const signal = AbortSignal.timeout(18e4);
    const response = await fetch(entry.url, { signal });
    await writeVerifiedTarball(entry, response, archive, { signal });
    const unpacked = path7.join(work, "out");
    await mkdir5(unpacked);
    await run(systemTar(), ["-xzf", archive, "-C", unpacked], { timeout: 12e4 });
    const tops = (await readdir5(unpacked, { withFileTypes: true })).filter((item) => item.isDirectory());
    if (tops.length !== 1) throw new Error(`Unexpected layout in ${entry.name}`);
    const destination = path7.join(modules, ...entry.path.split("/"));
    await mkdir5(path7.dirname(destination), { recursive: true });
    await rename2(path7.join(unpacked, tops[0].name), destination);
  } finally {
    await rm4(work, { recursive: true, force: true });
  }
}
async function locate(progress) {
  const here = path7.dirname(fileURLToPath3(import.meta.url));
  const manifestFile = path7.join(here, "web-runtime.json");
  if (!existsSync4(manifestFile)) {
    const dist = existsSync4(path7.join(here, "web-runtime")) ? here : path7.resolve(here, "../dist");
    return path7.join(dist, "web-runtime", "node_modules");
  }
  const text = await readFile4(manifestFile, "utf8");
  const manifest = JSON.parse(text);
  validateManifest(manifest);
  const name = `web-runtime-${createHash5("sha256").update(text).digest("hex").slice(0, 16)}`;
  const target = path7.join(CACHE, name);
  if (existsSync4(path7.join(target, ".ready"))) return path7.join(target, "node_modules");
  await mkdir5(CACHE, { recursive: true });
  const staging = `${target}.partial-${randomUUID2()}`;
  const modules = path7.join(staging, "node_modules");
  const scratch = path7.join(staging, ".download");
  try {
    await mkdir5(scratch, { recursive: true });
    const ordered = [...manifest.packages].sort((a, b) => a.path.split("/node_modules/").length - b.path.split("/node_modules/").length);
    const depths = [...new Set(ordered.map((entry) => entry.path.split("/node_modules/").length))];
    let done = 0;
    for (const depth of depths) {
      const level = ordered.filter((entry) => entry.path.split("/node_modules/").length === depth);
      for (let i = 0; i < level.length; i += PARALLEL) {
        const installs = level.slice(i, i + PARALLEL).map((entry) => install(entry, modules, scratch));
        try {
          await Promise.all(installs);
        } catch (error) {
          await Promise.allSettled(installs);
          throw error;
        }
        done += installs.length;
        progress(`Downloading the Vue / TypeScript service (first use): ${done}/${ordered.length}`);
      }
    }
    for (const relative of manifest.bundled) {
      await cp2(path7.join(here, "web-runtime-bundled", ...relative.split("/")), path7.join(modules, ...relative.split("/")), { recursive: true });
    }
    await rm4(scratch, { recursive: true, force: true });
    await writeFile3(path7.join(staging, ".ready"), name);
    try {
      await rename2(staging, target);
    } catch (error) {
      if (!existsSync4(path7.join(target, ".ready"))) throw error;
    }
  } finally {
    await rm4(staging, { recursive: true, force: true });
  }
  for (const entry of await readdir5(CACHE).catch(() => [])) {
    if (entry.startsWith("web-runtime-") && entry !== name && !entry.includes(".partial-")) await rm4(path7.join(CACHE, entry), { recursive: true, force: true }).catch(() => {
    });
  }
  return path7.join(target, "node_modules");
}

// src/candidates.ts
function targetKey(target) {
  return `${target.uri}:${target.range.start.line}:${target.range.start.character}:${target.range.end.line}:${target.range.end.character}`;
}
function uniqueTargets(targets) {
  return [...new Map(targets.map((target) => [targetKey(target), target])).values()];
}
function matchScore(text, query) {
  const haystack = text.normalize("NFKC").toLowerCase();
  const parts = query.normalize("NFKC").toLowerCase().trim().split(/\s+/).filter(Boolean);
  let score = 0;
  for (const part of parts) {
    const direct = haystack.indexOf(part);
    if (direct >= 0) {
      score += direct;
      continue;
    }
    let at = 0;
    for (const character of part) {
      const found = haystack.indexOf(character, at);
      if (found < 0) return Infinity;
      score += 25 + found - at;
      at = found + 1;
    }
  }
  return score;
}
function searchTargets(targets, query) {
  return targets.map((target, index) => ({ target, index, score: matchScore([target.label, target.symbol, target.packageName, target.module, target.signature].filter(Boolean).join(" "), query) })).filter((item) => Number.isFinite(item.score)).sort((a, b) => a.score - b.score || a.index - b.index).map((item) => item.target);
}
function sourcePreview(text, range, file) {
  const lines = text.split(/\r?\n/);
  const firstLine = Math.max(0, Math.min(lines.length - 1, range.start.line) - 12);
  const lastLine = Math.min(lines.length, Math.max(range.end.line + 13, firstLine + 30));
  const snippet = lines.slice(firstLine, lastLine).join("\n").slice(0, 15e4);
  return { text: snippet, firstLine, path: file, range: { start: { ...range.start, line: range.start.line - firstLine }, end: { ...range.end, line: range.end.line - firstLine } } };
}

// src/vue-options.ts
function vueOptionsNavigation(ts, parse, uri, text, position, kind) {
  if (kind !== "definition" && kind !== "references") return [];
  try {
    const ast = parse(text, { parseMode: "sfc" });
    const script = ast.children.find((node) => node.type === 1 && node.tag === "script" && !node.props.some((prop) => prop.type === 6 && prop.name === "setup"));
    const template = ast.children.find((node) => node.type === 1 && node.tag === "template");
    if (!script || script.type !== 1 || !template || template.type !== 1) return [];
    const scriptText = script.children.find((node) => node.type === 2);
    if (!scriptText || scriptText.type !== 2) return [];
    const source2 = ts.createSourceFile("component.ts", scriptText.content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const exported = source2.statements.find(ts.isExportAssignment);
    if (!exported) return [];
    let options = exported.expression;
    if (ts.isCallExpression(options) && options.arguments[0]) options = options.arguments[0];
    if (!ts.isObjectLiteralExpression(options)) return [];
    const members = /* @__PURE__ */ new Map();
    const nameOf = (name2) => name2 && (ts.isIdentifier(name2) || ts.isStringLiteral(name2)) ? name2.text : void 0;
    const add = (name2) => {
      const key = nameOf(name2);
      if (key && name2) members.set(key, [...members.get(key) ?? [], name2]);
    };
    for (const property of options.properties) {
      const key = nameOf(property.name);
      if (ts.isPropertyAssignment(property) && ["methods", "computed", "props"].includes(key ?? "") && ts.isObjectLiteralExpression(property.initializer)) {
        for (const member of property.initializer.properties) add(member.name);
      } else if (key === "data" || key === "setup") {
        const fn = ts.isMethodDeclaration(property) ? property : ts.isPropertyAssignment(property) && (ts.isFunctionExpression(property.initializer) || ts.isArrowFunction(property.initializer)) ? property.initializer : void 0;
        if (!fn?.body) continue;
        if (ts.isBlock(fn.body)) {
          for (const statement of fn.body.statements) if (ts.isReturnStatement(statement) && statement.expression && ts.isObjectLiteralExpression(statement.expression)) for (const member of statement.expression.properties) add(member.name);
        }
      }
    }
    const uses = [];
    const expression = (content, base) => {
      const expressionSource = ts.createSourceFile("expression.ts", content, ts.ScriptTarget.Latest, true);
      const locals = /* @__PURE__ */ new Set();
      const bindings = (node) => {
        if ((ts.isParameter(node) || ts.isVariableDeclaration(node)) && ts.isIdentifier(node.name)) locals.add(node.name.text);
        ts.forEachChild(node, bindings);
      };
      bindings(expressionSource);
      const identifiers = (node) => {
        if (ts.isIdentifier(node) && members.has(node.text) && !locals.has(node.text)) {
          const parent = node.parent;
          const propertyName = ts.isPropertyAccessExpression(parent) && parent.name === node;
          const objectKey = ts.isPropertyAssignment(parent) && parent.name === node;
          if ((!propertyName || parent.expression.kind === ts.SyntaxKind.ThisKeyword) && !objectKey) uses.push({ name: node.text, start: base + node.getStart(expressionSource), end: base + node.end });
        }
        ts.forEachChild(node, identifiers);
      };
      identifiers(expressionSource);
    };
    const visit = (node, scoped = false) => {
      if (node.type === 1) {
        scoped ||= node.props.some((prop) => prop.type === 7 && (prop.name === "for" || prop.name === "slot"));
        if (!scoped) {
          for (const prop of node.props) if (prop.type === 7 && prop.exp?.type === 4) expression(prop.exp.content, prop.exp.loc.start.offset);
        }
        for (const child of node.children) visit(child, scoped);
      } else if (node.type === 5 && node.content.type === 4 && !scoped) expression(node.content.content, node.content.loc.start.offset);
    };
    for (const node of template.children) visit(node);
    const lines = text.split("\n");
    const offset = lines.slice(0, position.line).reduce((sum, line) => sum + line.length + 1, 0) + position.character;
    const name = uses.find((use) => offset >= use.start && offset < use.end)?.name ?? [...members].find(([, nodes]) => nodes.some((node) => offset >= scriptText.loc.start.offset + node.getStart(source2) && offset < scriptText.loc.start.offset + node.end))?.[0];
    if (!name || members.get(name)?.length !== 1) return [];
    const point = (offset2) => {
      const prefix = text.slice(0, offset2).split("\n");
      return { line: prefix.length - 1, character: prefix.at(-1).length };
    };
    const result = (start, end) => ({ uri, label: uri.split("/").pop() ?? uri, symbol: name, range: { start: point(start), end: point(end) } });
    if (kind === "references") return uses.filter((use) => use.name === name).map((use) => result(use.start, use.end));
    const declaration = members.get(name)[0];
    return [result(scriptText.loc.start.offset + declaration.getStart(source2), scriptText.loc.start.offset + declaration.end)];
  } catch {
    return [];
  }
}

// src/web-language-server.ts
function languageServerExecutable() {
  if (!("bun" in process.versions)) return process.execPath;
  const executable = process.platform === "win32" ? "node.exe" : "node";
  for (const dir of (process.env.PATH ?? "").split(path8.delimiter)) {
    if (!path8.isAbsolute(dir)) continue;
    const candidate = path8.join(dir, executable);
    if (statSync(candidate, { throwIfNoEntry: false })?.isFile()) return candidate;
  }
  throw new Error("The Vue / TypeScript analysis service needs Node.js on the Orca application PATH.");
}
var WebLanguageServer = class {
  constructor(root, progress, log = () => {
  }) {
    this.root = root;
    this.progress = progress;
    this.log = log;
  }
  connection;
  child;
  ready;
  stopped = false;
  launched = false;
  completionProvider;
  documents = /* @__PURE__ */ new Map();
  queue = Promise.resolve();
  watcher;
  stderr = "";
  runtimeModules = "";
  async launch() {
    const executable = languageServerExecutable();
    const modules = await webRuntimeModules(this.progress);
    this.runtimeModules = modules;
    this.progress("Starting the Vue / TypeScript analysis service\u2026");
    const child = spawn3(executable, [path8.join(modules, "@vue/language-server/bin/vue-language-server.js"), "--stdio"], { cwd: this.root, env: { ...childEnv(), ...process.versions.electron ? { ELECTRON_RUN_AS_NODE: "1" } : {} }, stdio: "pipe" });
    this.child = child;
    child.stderr.on("data", (chunk) => {
      this.stderr = (this.stderr + String(chunk)).slice(-4e3);
    });
    const connection = (0, import_node3.createMessageConnection)(new import_node3.StreamMessageReader(child.stdout), new import_node3.StreamMessageWriter(child.stdin));
    this.connection = connection;
    child.on("error", (error) => {
      this.log(error.message);
      this.stopped = true;
      connection.dispose();
    });
    child.on("exit", (code) => {
      this.log(`The Vue / TS service exited: ${code ?? "signal"} ${this.stderr}`);
      this.stopped = true;
      connection.dispose();
    });
    connection.onError((error) => this.log(String(error)));
    connection.onRequest("workspace/configuration", (params) => params.items.map(({ section }) => {
      if (section === "typescript" || section === "javascript") return { suggest: { autoImports: false }, implicitProjectConfig: { checkJs: true, allowJs: true } };
      return null;
    }));
    connection.onRequest("client/registerCapability", () => null);
    connection.onRequest("client/unregisterCapability", () => null);
    connection.onRequest("window/workDoneProgress/create", () => null);
    connection.onNotification("window/logMessage", (data) => this.log(data.message));
    connection.onNotification("window/showMessage", (data) => this.progress(data.message));
    connection.listen();
    const timeout = AbortSignal.timeout(6e4);
    try {
      const initialized = await this.request("initialize", {
        processId: process.pid,
        clientInfo: { name: "JumpFin", version: "0.6.0" },
        rootUri: pathToFileURL3(this.root).href,
        workspaceFolders: [{ uri: pathToFileURL3(this.root).href, name: path8.basename(this.root) }],
        capabilities: {
          workspace: { configuration: true, workspaceFolders: true },
          textDocument: {
            synchronization: {},
            hover: { contentFormat: ["markdown", "plaintext"] },
            definition: { linkSupport: true },
            typeDefinition: { linkSupport: true },
            implementation: { linkSupport: true },
            references: {},
            documentSymbol: { hierarchicalDocumentSymbolSupport: true },
            callHierarchy: {},
            completion: { contextSupport: true, completionItem: { snippetSupport: false, insertReplaceSupport: true } }
          },
          general: { positionEncodings: ["utf-16"] }
        },
        initializationOptions: { typescript: { tsdk: path8.join(modules, "typescript/lib") }, vue: { hybridMode: false } }
      }, timeout);
      this.completionProvider = initialized.capabilities.completionProvider;
      await connection.sendNotification("initialized", {});
      try {
        this.watcher = watch(this.root, { recursive: true }, (_event, filename) => {
          if (!filename || /(^|[/\\])(node_modules|\.git|dist|build|coverage)([/\\]|$)/.test(filename)) return;
          const file = path8.resolve(this.root, filename);
          void connection.sendNotification("workspace/didChangeWatchedFiles", { changes: [{ uri: pathToFileURL3(file).href, type: existsSync5(file) ? 2 : 3 }] }).catch(() => {
          });
        });
        this.watcher.on("error", (error) => this.log(error.message));
      } catch (error) {
        this.log(`File watching is unavailable: ${error}`);
      }
      this.launched = true;
      this.progress("Vue / TypeScript \xB7 Analysis ready");
    } catch (error) {
      this.dispose();
      throw new Error(`Failed to start the Vue / TS analysis service: ${error}`);
    }
  }
  async request(method, params, signal) {
    if (!this.connection || this.stopped) throw new Error(`The Vue / TS analysis service is unavailable: ${this.stderr.slice(-500)}`);
    const token = new import_node3.CancellationTokenSource();
    const abort = () => token.cancel();
    if (signal?.aborted) throw new Error("Request cancelled");
    signal?.addEventListener("abort", abort, { once: true });
    try {
      return await this.connection.sendRequest(method, params, token.token);
    } finally {
      signal?.removeEventListener("abort", abort);
      token.dispose();
    }
  }
  async sync(uri, text) {
    if (this.stopped) throw new Error("The Vue / TS analysis service stopped; please reconnect");
    await (this.ready ??= this.launch());
    const action = this.queue.then(async () => {
      const previous = this.documents.get(uri);
      if (previous?.text === text) return;
      const version = (previous?.version ?? 0) + 1;
      if (!previous) await this.connection.sendNotification("textDocument/didOpen", { textDocument: { uri, languageId: lspLanguage(uri), version, text } });
      else await this.connection.sendNotification("textDocument/didChange", { textDocument: { uri, version }, contentChanges: [{ text }] });
      this.documents.set(uri, { text, version });
    });
    this.queue = action.catch(() => {
    });
    await action;
  }
  async navigate(uri, text, position, kind, signal) {
    await this.sync(uri, text);
    const targets = normalizeLocations(await this.request(`textDocument/${kind}`, { textDocument: { uri }, position, ...kind === "references" ? { context: { includeDeclaration: false } } : {} }, signal));
    if (uri.endsWith(".vue") && (!targets.length || kind === "references")) {
      const require2 = createRuntimeRequire(import.meta.url);
      const ts = require2(path8.join(this.runtimeModules, "typescript"));
      const { parse } = require2(path8.join(this.runtimeModules, "@vue/compiler-dom"));
      return uniqueTargets([...targets, ...vueOptionsNavigation(ts, parse, uri, text, position, kind)]);
    }
    return targets;
  }
  async hover(uri, text, position, signal) {
    if (!this.analysisReady || signal?.aborted) return null;
    await this.sync(uri, text);
    if (signal?.aborted) return null;
    return this.request("textDocument/hover", { textDocument: { uri }, position }, signal);
  }
  async complete(uri, text, { position, triggerCharacter }, signal) {
    if (!this.analysisReady || !this.completionProvider || signal?.aborted) return [];
    await this.sync(uri, text);
    if (signal?.aborted) return [];
    const context = triggerCharacter && this.completionProvider.triggerCharacters?.includes(triggerCharacter) ? { triggerKind: 2, triggerCharacter } : { triggerKind: 1 };
    const result = await this.request("textDocument/completion", { textDocument: { uri }, position, context }, signal);
    if (signal?.aborted || !result) return [];
    const suggestions = [];
    for (const { label, detail, filterText, kind, insertText, insertTextFormat, textEdit, additionalTextEdits } of Array.isArray(result) ? result : result.items) {
      if (insertTextFormat === 2) continue;
      suggestions.push({
        label,
        detail,
        filterText,
        kind,
        insertText: textEdit?.newText ?? insertText ?? label,
        range: textEdit && ("range" in textEdit ? textEdit.range : textEdit.replace),
        additionalTextEdits
      });
    }
    return suggestions;
  }
  async symbols(uri, text, signal) {
    await this.sync(uri, text);
    return flattenSymbols(uri, await this.request("textDocument/documentSymbol", { textDocument: { uri } }, signal));
  }
  async incomingCalls(uri, text, position, signal) {
    await this.sync(uri, text);
    const items = await this.request("textDocument/prepareCallHierarchy", { textDocument: { uri }, position }, signal);
    if (!items?.length) return [];
    return callerTargets(await this.request("callHierarchy/incomingCalls", { item: items[0] }, signal));
  }
  async virtualText() {
    throw new Error("This language service only offers a preview of on-disk source code");
  }
  async close(uri) {
    if (this.documents.delete(uri) && !this.stopped) await this.connection?.sendNotification("textDocument/didClose", { textDocument: { uri } });
  }
  get healthy() {
    return !this.stopped;
  }
  get analysisReady() {
    return this.launched && !this.stopped;
  }
  async whenReady() {
    if (!this.stopped) await (this.ready ??= this.launch());
  }
  dispose() {
    this.stopped = true;
    this.watcher?.close();
    this.connection?.dispose();
    this.child?.kill();
    this.documents.clear();
  }
};

// src/history.ts
var NavigationHistory = class {
  back = [];
  forward = [];
  record(origin) {
    this.back.push(origin);
    if (this.back.length > 100) this.back.shift();
    this.forward = [];
  }
  peek(direction) {
    return (direction === "back" ? this.back : this.forward).at(-1);
  }
  move(direction, origin) {
    const from = direction === "back" ? this.back : this.forward;
    const into = direction === "back" ? this.forward : this.back;
    const target = from.pop();
    if (target) into.push(origin);
    return target;
  }
  get state() {
    return { back: !!this.back.length, forward: !!this.forward.length };
  }
};

// src/target-source.ts
import path9 from "node:path";
import { fileURLToPath as fileURLToPath4 } from "node:url";

// src/beans.ts
var SUFFIX = /(?:Impl|Implementation)$/;
function injectionName(line, character) {
  let end = character;
  while (end < line.length && /[\w$]/.test(line[end])) end++;
  const rest = line.slice(end);
  return rest.match(/^\s*(?:<[^>]*>)?\s+([a-z_$][\w$]*)\s*(?:[;=,)]|$)/)?.[1];
}
function decoratorsAbove(lines, line) {
  const collected = [lines[line] ?? ""];
  for (let at = line - 1; at >= 0 && line - at <= 15; at--) {
    const current = lines[at].trim();
    if (/[;}]$/.test(current) || /^(?:package|import)\b/.test(current)) break;
    collected.unshift(lines[at]);
  }
  return collected.join("\n");
}
function rankBean(text, range, className, file, wanted) {
  const lines = typeof text === "string" ? text.split(/\r?\n/) : text;
  if (!lines[range.start.line]) return { rank: 20, badges: [] };
  const header = decoratorsAbove(lines, range.start.line);
  const badges = [];
  let rank = 10;
  const names = /* @__PURE__ */ new Set();
  if (className) names.add(className.replace(SUFFIX, "").replace(/^./, (first) => first.toLowerCase()));
  const named = header.match(/@(?:Component|Service|Repository|Controller|Bean)\(\s*(?:value\s*=\s*)?"([^"]+)"/)?.[1];
  if (named) names.add(named);
  if (/@Primary\b/.test(header)) {
    badges.push("@Primary");
    rank -= 4;
  }
  const qualifier = header.match(/@Qualifier\(\s*(?:value\s*=\s*)?"([^"]+)"/)?.[1];
  if (qualifier) {
    badges.push(`@Qualifier("${qualifier}")`);
    names.add(qualifier);
  }
  if (wanted && [...names].some((name) => name.toLowerCase() === wanted.toLowerCase())) {
    badges.unshift(`name matches "${wanted}"`);
    rank -= 8;
  }
  const profile = header.match(/@Profile\(\s*(?:value\s*=\s*)?([^)]*)\)/)?.[1]?.replace(/\s+/g, " ").trim();
  if (profile) {
    badges.push(`@Profile(${profile})`);
    rank += 2;
  }
  if (/@Conditional\w*\b/.test(header)) {
    badges.push("@Conditional\u2026");
    rank += 2;
  }
  if (/@Deprecated\b/.test(header)) {
    badges.push("@Deprecated");
    rank += 3;
  }
  if (/(?:^|[\\/])src[\\/]test[\\/]/.test(file)) {
    badges.push("test");
    rank += 6;
  }
  if (/\babstract\s+class\b/.test(header)) {
    badges.push("abstract");
    rank += 5;
  }
  return { rank, badges };
}

// src/target-source.ts
function moduleOf(workspaceRoot, relative) {
  const segments = relative.split(path9.sep);
  const sourceIndex = segments.indexOf("src");
  return sourceIndex > 0 ? segments.slice(0, sourceIndex).join("/") : path9.basename(workspaceRoot);
}
async function describeTargets(targets, workspaceRoot, load, signal, injection) {
  const ranks = injection && /* @__PURE__ */ new Map();
  const files = /* @__PURE__ */ new Map();
  for (const [index, target] of targets.entries()) {
    if (target.uri.startsWith("file:")) {
      const matches = files.get(target.uri);
      if (matches) matches.push(index);
      else files.set(target.uri, [index]);
    } else targets[index] = describeVirtualTarget(target);
  }
  let remaining = 32 * 1024 * 1024;
  let reads = 0;
  for (const [uri, matches] of files) {
    if (signal.aborted) throw new Error("Request cancelled");
    const text = remaining > 0 && reads++ < 256 ? await load(uri, Math.min(remaining, MAX_SOURCE_BYTES)).catch(() => "") : "";
    remaining -= Buffer.byteLength(text);
    const lines = text.split(/\r?\n/);
    const packageName = text.match(/^\s*package\s+([\w.]+)\s*;/m)?.[1];
    for (const index of matches) {
      const target = describeTarget(targets[index], lines, packageName, workspaceRoot);
      targets[index] = target;
      if (ranks && text) {
        const { rank, badges } = rankBean(lines, target.range, target.symbol, fileURLToPath4(uri), injection?.name);
        ranks.set(target, rank);
        if (badges.length) target.signature = `${badges.join(" \xB7 ")} \u2014 ${target.signature}`;
      }
    }
  }
  if (ranks) targets.sort((a, b) => (ranks.get(a) ?? 20) - (ranks.get(b) ?? 20));
}
function describeTarget(target, lines, packageName, workspaceRoot) {
  const line = lines[target.range.start.line] ?? "";
  const symbol = target.range.start.line === target.range.end.line ? line.slice(target.range.start.character, target.range.end.character) : void 0;
  const file = target.uri.startsWith("file:") ? fileURLToPath4(target.uri) : void 0;
  const relative = file ? path9.relative(workspaceRoot, file) : target.label;
  const projectSource = !!file && relative !== ".." && !relative.startsWith(`..${path9.sep}`) && !path9.isAbsolute(relative);
  const module = projectSource ? moduleOf(workspaceRoot, relative) : "Dependencias";
  const symbolName = target.symbol || symbol?.trim();
  const signature = line.trim().slice(0, 1e3);
  return { ...target, label: projectSource ? relative : target.label, ...symbolName ? { symbol: symbolName } : {}, ...packageName ? { packageName } : {}, module, source: projectSource ? "project" : "library", signature, preview: signature };
}
function describeVirtualTarget(target) {
  try {
    const segments = new URL(target.uri).pathname.split("/").filter(Boolean).map(decodeURIComponent);
    const name = segments.at(-1) ?? target.label;
    return { ...target, symbol: name.replace(/\.class$/, ""), packageName: segments.slice(1, -1).join("."), module: segments[0] ?? "Dependencias", source: "library" };
  } catch {
    return { ...target, source: "library", module: "Dependencias" };
  }
}

// src/endpoint-search.ts
import { lstat as lstat3, realpath as realpath4 } from "node:fs/promises";
import path10 from "node:path";
import { pathToFileURL as pathToFileURL4 } from "node:url";

// src/endpoints.ts
var HTTP = { GET: true, POST: true, PUT: true, DELETE: true, PATCH: true, HEAD: true, OPTIONS: true, TRACE: true };
var MAX_ENDPOINTS = 4096;
var MAX_COMPONENT_LENGTH = 8192;
var MAX_ENDPOINT_TEXT = 1024 * 1024;
function afterLiteral(text, start) {
  const quote = text[start];
  const block = quote === '"' && text.startsWith('"""', start);
  for (let i = start + (block ? 3 : 1); i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (block ? text.startsWith('"""', i) : text[i] === quote) return i + (block ? 3 : 1);
    else if (!block && text[i] === "\n") return i;
  }
  return text.length;
}
function maskComments(text) {
  let out = "", from = 0;
  const markers = /["']|\/\/|\/\*/g;
  for (let match = markers.exec(text); match; match = markers.exec(text)) {
    const at = match.index;
    if (match[0].length === 1) {
      markers.lastIndex = afterLiteral(text, at);
      continue;
    }
    out += text.slice(from, at);
    if (match[0] === "//") {
      while (markers.lastIndex < text.length && text[markers.lastIndex] !== "\n" && text[markers.lastIndex] !== "\r") markers.lastIndex++;
      out += " ".repeat(markers.lastIndex - at);
    } else {
      const end = text.indexOf("*/", at + 2);
      markers.lastIndex = end < 0 ? text.length : end + 2;
      out += text.slice(at, markers.lastIndex).replace(/[^\r\n]+/g, (line) => " ".repeat(line.length));
    }
    from = markers.lastIndex;
  }
  return from ? out + text.slice(from) : text;
}
function closing(text, open3) {
  let depth = 1;
  for (let i = open3 + 1; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'") i = afterLiteral(text, i) - 1;
    else if (c === "(") depth++;
    else if (c === ")" && --depth === 0) return i;
  }
  return -1;
}
function* splitTop(text) {
  let depth = 0, start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'") i = afterLiteral(text, i) - 1;
    else if ("({[".includes(c)) depth++;
    else if (")}]".includes(c)) depth--;
    else if (c === "," && depth === 0) {
      yield text.slice(start, i).trim();
      start = i + 1;
    }
  }
  const tail = text.slice(start).trim();
  if (tail) yield tail;
}
function pathValues(expression) {
  const trimmed = expression.trim();
  const inner = trimmed.startsWith("{") && trimmed.endsWith("}") ? trimmed.slice(1, -1) : trimmed;
  const values = [];
  let hasValue = false;
  for (const part of splitTop(inner)) {
    hasValue = true;
    if (part.length > MAX_COMPONENT_LENGTH) continue;
    const literal = part.match(/^"((?:[^"\\]|\\.)*)"$/);
    values.push(literal ? literal[1] : `{${part.replace(/\s+/g, "")}}`);
    if (values.length === MAX_ENDPOINTS) break;
  }
  return hasValue ? values : [""];
}
function methodValues(expression) {
  const methods = [];
  for (const match of expression.matchAll(/\b([A-Z]{3,7})\b/g)) {
    if (Object.hasOwn(HTTP, match[1])) methods.push(match[1]);
    if (methods.length === MAX_ENDPOINTS) break;
  }
  return methods;
}
function annotationArguments(args) {
  let paths;
  let methods = [];
  let first = true;
  for (const part of splitTop(args)) {
    const named = part.match(/^(\w+)\s*=\s*([\s\S]*)$/);
    if (named) {
      if (named[1] === "value" || named[1] === "path") paths = pathValues(named[2]);
      else if (named[1] === "method") methods = methodValues(named[2]);
    } else if (first) paths = pathValues(part);
    first = false;
  }
  return { paths: paths ?? [""], methods };
}
function joinPaths(base, path15) {
  const joined = `/${base}/${path15}`.replace(/\/{2,}/g, "/");
  return joined.length > 1 ? joined.replace(/\/$/, "") : joined;
}
function declarationAfter(masked, after) {
  let i = after;
  for (; ; ) {
    while (/\s/.test(masked[i] ?? "")) i++;
    if (masked[i] !== "@") break;
    i++;
    while (/[\w.]/.test(masked[i] ?? "")) i++;
    let probe = i;
    while (/\s/.test(masked[probe] ?? "")) probe++;
    if (masked[probe] === "(") {
      const close = closing(masked, probe);
      if (close < 0) return { start: masked.length, kind: "other" };
      i = close + 1;
    }
  }
  const boundary = /[{;]/g;
  boundary.lastIndex = i;
  const body = boundary.exec(masked);
  if (!body) return { start: masked.length, kind: "other" };
  const header = masked.slice(i, body.index);
  const call = header.indexOf("(");
  const typeMatch = (call < 0 ? header : header.slice(0, call)).match(/\b(?:class|interface|record|enum)\s+([A-Za-z_$][\w$]*)/);
  if (typeMatch && body[0] === "{") return { start: i, kind: "class", name: typeMatch[1], bodyStart: body.index };
  if (call < 0) return { start: i, kind: "other" };
  let end = i + call;
  while (end > i && /\s/.test(masked[end - 1])) end--;
  let start = end;
  while (start > i && /[\w$]/.test(masked[start - 1])) start--;
  return /[A-Za-z_$]/.test(masked[start] ?? "") && start < end ? { start: i, kind: "method", name: masked.slice(start, end), nameAt: start } : { start: i, kind: "other" };
}
function detached(text) {
  return Buffer.from(text, "utf16le").toString("utf16le");
}
function parseEndpoints(text) {
  const masked = maskComments(text);
  const found = [];
  const scopes = [];
  let depth = 0;
  let lastDeclaration;
  let pendingClass;
  let lastClass = "";
  let line = 0, lineStart = 0, nextLine = masked.indexOf("\n");
  let remainingText = MAX_ENDPOINT_TEXT;
  const tokens = /@(Get|Post|Put|Delete|Patch|Request)Mapping\b|\b(?:class|interface|record)\s+([A-Za-z_$][\w$]*)|[{}"']/g;
  scan: for (let match = tokens.exec(masked); match; match = tokens.exec(masked)) {
    const token = match[0];
    if (match[2]) {
      lastClass = match[2];
    } else if (token === "{") {
      depth++;
      if (lastDeclaration?.kind === "class" && lastDeclaration.bodyStart === match.index && pendingClass) scopes.push({ depth, mapping: pendingClass });
    } else if (token === "}") {
      if (scopes.at(-1)?.depth === depth) scopes.pop();
      depth--;
    } else if (!match[1]) {
      tokens.lastIndex = afterLiteral(masked, match.index);
    } else {
      let end = tokens.lastIndex;
      let probe = end;
      while (/\s/.test(masked[probe] ?? "")) probe++;
      let args = "";
      if (masked[probe] === "(") {
        const close = closing(masked, probe);
        if (close < 0) break;
        args = masked.slice(probe + 1, close);
        end = close + 1;
      }
      tokens.lastIndex = end;
      if (!lastDeclaration || lastDeclaration.start < end) {
        lastDeclaration = declarationAfter(masked, end);
        pendingClass = void 0;
      }
      if (lastDeclaration.kind === "other" || lastDeclaration.name.length > MAX_COMPONENT_LENGTH) continue;
      if (lastDeclaration.kind === "class") {
        pendingClass ??= { name: lastDeclaration.name, paths: annotationArguments(args).paths };
        continue;
      }
      const { name, nameAt } = lastDeclaration;
      const owner = scopes.at(-1)?.mapping;
      const className = owner?.name ?? lastClass;
      if (className.length > MAX_COMPONENT_LENGTH) continue;
      while (nextLine !== -1 && nextLine < nameAt) {
        line++;
        lineStart = nextLine + 1;
        nextLine = masked.indexOf("\n", lineStart);
      }
      const { paths, methods } = annotationArguments(args);
      const verbs = match[1] === "Request" ? methods.length ? methods : ["ANY"] : [match[1].toUpperCase()];
      const methodName = detached(name), detachedClass = detached(className);
      for (const base of owner?.paths ?? [""]) for (const route of paths) {
        const joined = detached(joinPaths(base, route));
        for (const method of verbs) {
          remainingText -= method.length + joined.length + className.length + name.length;
          if (found.length === MAX_ENDPOINTS || remainingText < 0) break scan;
          found.push({ method, path: joined, className: detachedClass, methodName, line, character: nameAt - lineStart });
        }
      }
    }
  }
  return found.sort((a, b) => a.line - b.line || a.method.localeCompare(b.method));
}

// src/endpoint-search.ts
var RESULT_LIMIT = 100;
var CACHE_FILES = 512;
var CACHE_BYTES = 16 * 1024 * 1024;
async function sourceStamp(file) {
  const info = await lstat3(file, { bigint: true }).catch(() => void 0);
  if (!info?.isFile() || info.size > BigInt(MAX_SOURCE_BYTES)) return void 0;
  return `${info.dev}:${info.ino}:${info.size}:${info.mtimeNs}:${info.ctimeNs}`;
}
function createEndpointSearch() {
  const cache = /* @__PURE__ */ new Map();
  let cachedBytes = 0;
  async function endpointsFor(file, root, signal) {
    const stamp = await sourceStamp(file);
    signal.throwIfAborted();
    if (!stamp) return void 0;
    const cached = cache.get(file);
    if (cached) {
      cache.delete(file);
      if (cached.stamp === stamp) {
        cache.set(file, cached);
        return cached.endpoints;
      }
      cachedBytes -= cached.bytes;
    }
    const source2 = await readSourceDocument(file, [root]).catch(() => void 0);
    signal.throwIfAborted();
    if (!source2 || source2.path !== file || await sourceStamp(file) !== stamp) return void 0;
    signal.throwIfAborted();
    const endpoints = parseEndpoints(source2.text);
    const bytes = file.length * 2 + stamp.length * 2 + endpoints.reduce((sum, endpoint) => sum + 128 + 2 * (endpoint.path.length + endpoint.method.length + endpoint.className.length + endpoint.methodName.length), 0);
    cachedBytes -= cache.get(file)?.bytes ?? 0;
    cache.delete(file);
    cache.set(file, { stamp, endpoints, bytes });
    cachedBytes += bytes;
    for (const [key, entry] of cache) {
      if (cache.size <= CACHE_FILES && cachedBytes <= CACHE_BYTES) break;
      cache.delete(key);
      cachedBytes -= entry.bytes;
    }
    return endpoints;
  }
  return async (root, query, signal) => {
    signal.throwIfAborted();
    const canonicalRoot = await realpath4(root).catch(() => void 0);
    signal.throwIfAborted();
    if (canonicalRoot !== root) throw new Error("The workspace path is unavailable or changed");
    const files = await grepFiles(root, "@(Get|Post|Put|Delete|Patch|Request)Mapping", "java", signal).catch((error) => {
      signal.throwIfAborted();
      throw new Error(errorMessage(error));
    });
    const ranked = [];
    const hasQuery = query.normalize("NFKC").trim().length > 0;
    let total = 0;
    for (const file of files) {
      signal.throwIfAborted();
      const real = await realpath4(file).catch(() => void 0);
      if (!real || !inside(root, real)) continue;
      const relative = path10.relative(root, real);
      if (relative.toLowerCase().split(path10.sep).includes(LIBRARY_FOLDER)) continue;
      const endpoints = await endpointsFor(real, root, signal);
      if (!endpoints?.length) continue;
      const count = hasQuery ? endpoints.length : Math.min(endpoints.length, RESULT_LIMIT - ranked.length);
      total += endpoints.length - count;
      if (!count) continue;
      const module = moduleOf(root, relative);
      const prefix = `${relative} `;
      const moduleLabel = module ? ` ${module} ` : " ";
      let uri;
      for (let i = 0; i < count; i++) {
        const endpoint = endpoints[i];
        const symbol = `${endpoint.method} ${endpoint.path}`;
        const signature = `${endpoint.className}#${endpoint.methodName}`;
        const score = hasQuery ? matchScore(`${prefix}${symbol}${moduleLabel}${signature}`, query) : 0;
        if (!Number.isFinite(score)) continue;
        total++;
        const worst = ranked[RESULT_LIMIT - 1];
        if (worst && score >= worst.score) continue;
        const { line, character } = endpoint;
        const target = {
          uri: uri ??= pathToFileURL4(real).href,
          range: { start: { line, character }, end: { line, character: character + endpoint.methodName.length } },
          label: relative,
          symbol,
          signature,
          module,
          source: "project"
        };
        let at = ranked.length;
        while (at > 0 && ranked[at - 1].score > score) at--;
        ranked.splice(at, 0, { score, target });
        if (ranked.length > RESULT_LIMIT) ranked.pop();
      }
    }
    signal.throwIfAborted();
    return { targets: ranked.map(({ target }) => target), total };
  };
}

// src/project-jdk.ts
import { access as access2, readFile as readFile5, readdir as readdir6, realpath as realpath5 } from "node:fs/promises";
import os from "node:os";
import path11 from "node:path";
var JAVA3 = process.platform === "win32" ? "java.exe" : "java";
function normalizeJavaVersion(value) {
  const match = value?.trim().match(/^(?:1\.)?(\d{1,2})$/);
  return match ? Number(match[1]) : void 0;
}
function javaVersionFromPom(pom) {
  const clean = pom.replace(/<!--[\s\S]*?(?:-->|$)/g, "");
  const content = /\s*([^<\s]+)\s*/y;
  const tag = (name) => {
    if (!name || /[<>\s/]/.test(name)) return void 0;
    const open3 = `<${name}>`;
    const close = `</${name}>`;
    for (let start = clean.indexOf(open3); start !== -1; start = clean.indexOf(open3, start + open3.length)) {
      content.lastIndex = start + open3.length;
      const match = content.exec(clean);
      if (match && clean.startsWith(close, content.lastIndex)) return match[1];
    }
    return void 0;
  };
  const resolve = (value) => value?.replace(/^\$\{([^}]+)\}$/, (_all, key) => tag(key) ?? "");
  for (const name of ["maven.compiler.release", "java.version", "maven.compiler.source", "maven.compiler.target", "release", "source", "target"]) {
    const version = normalizeJavaVersion(resolve(tag(name)));
    if (version) return version;
  }
  return void 0;
}
function javaVersionFromGradle(script) {
  const clean = script.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, "").replace(/\/\/[^\n]*/g, "");
  const patterns = [
    /JavaLanguageVersion\.of\(\s*(\d+)\s*\)/,
    /JavaVersion\.VERSION_(\d+(?:_\d+)?)/,
    /(?:source|target)Compatibility\s*(?:=\s*)?['"]?(\d+(?:\.\d+)?)['"]?/,
    /jvmTarget\s*=\s*['"](\d+(?:\.\d+)?)['"]/
  ];
  for (const pattern of patterns) {
    const version = normalizeJavaVersion(clean.match(pattern)?.[1]?.replace("_", "."));
    if (version) return version;
  }
  return void 0;
}
async function projectJavaVersion(root) {
  const workspace = await realpath5(root).catch(() => void 0);
  if (workspace === void 0) return void 0;
  const roots = [workspace];
  const pom = await readSource(path11.join(workspace, "pom.xml"), roots).catch(() => "");
  const fromPom = pom && javaVersionFromPom(pom);
  if (fromPom) return fromPom;
  for (const name of ["build.gradle", "build.gradle.kts"]) {
    const script = await readSource(path11.join(workspace, name), roots).catch(() => "");
    const version = script && javaVersionFromGradle(script);
    if (version) return version;
  }
  return void 0;
}
function jdkParents(env = process.env, home = os.homedir(), platform = process.platform) {
  const parents = [path11.join(home, ".jdks"), path11.join(home, ".sdkman", "candidates", "java"), path11.join(home, ".gradle", "jdks")];
  if (platform === "win32") {
    for (const base of [env.ProgramFiles, env["ProgramFiles(x86)"], "C:\\Program Files"].filter(Boolean)) {
      for (const vendor of ["Java", "Eclipse Adoptium", "Microsoft", "Zulu", "Amazon Corretto", "BellSoft", "Semeru", "AdoptOpenJDK"]) parents.push(path11.join(base, vendor));
    }
  } else if (platform === "darwin") parents.push("/Library/Java/JavaVirtualMachines");
  else parents.push("/usr/lib/jvm", "/usr/java", "/opt/java");
  return [...new Set(parents)];
}
async function majorOf(home) {
  const release = await readFile5(path11.join(home, "release"), "utf8").catch(() => "");
  return normalizeJavaVersion(release.match(/JAVA_VERSION="([^"]+)"/)?.[1]?.replace(/^(1\.\d+|\d+).*$/, "$1"));
}
async function installedJdks(parents = jdkParents(), extra = [process.env.JAVA_HOME]) {
  const homes = extra.filter(Boolean);
  for (const parent of parents) {
    for (const entry of await readdir6(parent).catch(() => [])) {
      homes.push(path11.join(parent, entry), path11.join(parent, entry, "Contents", "Home"));
    }
  }
  const found = [];
  for (const home of new Set(homes)) {
    const major = await majorOf(home);
    const hasJava = await access2(path11.join(home, "bin", JAVA3)).then(() => true, () => false);
    if (major && hasJava) found.push({ home, major });
  }
  return found;
}
function runtimeName(major) {
  return major === 8 ? "JavaSE-1.8" : `JavaSE-${major}`;
}
async function detectProjectJdk(root, jdks) {
  const wanted = await projectJavaVersion(root);
  if (!wanted) return void 0;
  return (jdks ?? await installedJdks()).find((jdk) => jdk.major === wanted);
}

// src/review-worker.ts
import path13 from "node:path";
import { fileURLToPath as fileURLToPath5 } from "node:url";

// src/git-review.ts
import { createHash as createHash6 } from "node:crypto";
import { execFile as execFile2 } from "node:child_process";
import { mkdir as mkdir6, readFile as readFile6, readdir as readdir7, realpath as realpath6, rename as rename3, rm as rm5, writeFile as writeFile4 } from "node:fs/promises";
import path12 from "node:path";
var sourceFile = /\.(?:java|xml|properties|gradle|kts|json|vue|[cm]?[jt]sx?|css|scss|sass|html|ya?ml)$|(?:^|\/)lombok\.config$/i;
var ignored = /(?:^|\/)(?:node_modules|target|build|dist|package-output|\.git)\//;
var snapshots = /* @__PURE__ */ new Map();
var GIT_SAFE = ["-c", "core.fsmonitor=false"];
var GIT_ENV = { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_TERMINAL_PROMPT: "0" };
async function git(repository, args, maxBuffer = 4 * 1024 * 1024) {
  return (await run("git", ["-C", repository, ...GIT_SAFE, ...args], { encoding: "utf8", maxBuffer, timeout: 3e4, env: GIT_ENV })).stdout;
}
async function gitRepositories(workspaceRoot) {
  workspaceRoot = await realpath6(workspaceRoot);
  try {
    const root = await realpath6((await git(workspaceRoot, ["rev-parse", "--show-toplevel"])).trim());
    if (root === workspaceRoot) return [root];
  } catch {
  }
  const repositories = [];
  for (const entry of (await readdir7(workspaceRoot, { withFileTypes: true })).slice(0, 300)) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const candidate = await realpath6(path12.join(workspaceRoot, entry.name));
    if (!inside(workspaceRoot, candidate)) continue;
    try {
      const root = await realpath6((await git(candidate, ["rev-parse", "--show-toplevel"])).trim());
      if (root === candidate) repositories.push(root);
    } catch {
    }
  }
  return repositories.sort();
}
async function commitHistory(repository) {
  const output = await git(repository, ["log", "-40", "--format=%H%x00%s%x00%aI"]);
  return output.trim().split("\n").filter(Boolean).map((line) => {
    const [revision, subject, date] = line.split("\0");
    return { revision, subject, date };
  });
}
function changedPaths(output) {
  const fields = output.split("\0");
  const files = [];
  for (let i = 0; i < fields.length && fields[i]; ) {
    const status = fields[i++];
    const first = fields[i++];
    if (!first) throw new Error("The Git file list is incomplete");
    if (/^[RC]/.test(status)) {
      const afterPath = fields[i++];
      if (!afterPath) throw new Error("The Git rename record is incomplete");
      files.push({ status, beforePath: first, afterPath });
    } else files.push({ status, ...status !== "A" ? { beforePath: first } : {}, ...status !== "D" ? { afterPath: first } : {} });
  }
  return files;
}
async function reviewCommit(repository, ref) {
  if (!ref || ref.length > 200 || /[\0\r\n]/.test(ref) || ref.startsWith("-")) throw new Error("Invalid commit identifier");
  const revision = (await git(repository, ["rev-parse", "--verify", "--end-of-options", `${ref}^{commit}`])).trim();
  const metadata = (await git(repository, ["show", "-s", "--format=%P%n%s%n%aI", revision])).trimEnd().split("\n");
  const parent = metadata[0].split(" ")[0] || void 0;
  const output = parent ? await git(repository, ["diff", "--no-ext-diff", "--no-textconv", "--name-status", "-z", "--find-renames", parent, revision, "--"]) : await git(repository, ["diff-tree", "--no-ext-diff", "--no-textconv", "--root", "--no-commit-id", "-r", "--name-status", "-z", revision, "--"]);
  return { revision, ...parent ? { parent } : {}, subject: metadata[1], date: metadata[2], files: changedPaths(output) };
}
async function revisionDocument(repository, commit, file, side) {
  const revision = side === "before" ? commit.parent : commit.revision;
  const filename = side === "before" ? file.beforePath : file.afterPath;
  if (!revision || !filename) return;
  const contents = await run("git", ["-C", repository, ...GIT_SAFE, "show", "--no-textconv", `${revision}:${filename}`], { encoding: "buffer", maxBuffer: 45e4, timeout: 15e3, env: GIT_ENV });
  const buffer = contents.stdout;
  if (buffer.includes(0)) throw new Error("The file is binary and cannot be shown as source code");
  return { repository, revision, path: filename, side, text: buffer.toString("utf8").replace(/\r\n?/g, "\n") };
}
function readObjects(repository, objects) {
  return new Promise((resolve, reject) => {
    const child = execFile2("git", ["-C", repository, ...GIT_SAFE, "cat-file", "--batch"], { encoding: "buffer", maxBuffer: 70 * 1024 * 1024, timeout: 6e4, env: GIT_ENV }, (error, stdout) => error ? reject(error) : resolve(stdout));
    child.stdin?.on("error", reject);
    child.stdin?.end(objects.join("\n") + "\n");
  });
}
async function revisionWorkspace(repository, revision, cacheRoot = path12.join(CACHE, "revisions")) {
  if (!/^[a-f0-9]{40,64}$/.test(revision)) throw new Error("Historical analysis needs the full commit hash");
  const key = createHash6("sha256").update(`${repository}\0${revision}`).digest("hex").slice(0, 32);
  const directory2 = path12.join(cacheRoot, key);
  const old = snapshots.get(directory2);
  if (old) return old;
  const prepare = async () => {
    if (await readFile6(path12.join(directory2, ".jumplens-ready"), "utf8").then((text) => text === revision, () => false)) return directory2;
    const output = await git(repository, ["ls-tree", "-r", "-l", "-z", revision], 16 * 1024 * 1024);
    const files = [];
    for (const line of output.split("\0").filter(Boolean)) {
      const at = line.indexOf("	");
      const [mode, type, object2, size] = line.slice(0, at).trim().split(/\s+/);
      const filename = line.slice(at + 1);
      if (!/^100(?:644|755)$/.test(mode) || type !== "blob" || !sourceFile.test(filename) || ignored.test(filename)) continue;
      if (!inside(directory2, path12.resolve(directory2, filename))) throw new Error("Invalid historical source path");
      files.push({ path: filename, object: object2, size: Number(size) });
    }
    if (files.length > 2e4 || files.reduce((total, file) => total + file.size, 0) > 64 * 1024 * 1024) throw new Error("The historical project source exceeds the analysis cache limit; you can still read it with syntax highlighting");
    const staging = `${directory2}.partial-${process.pid}-${Date.now()}`;
    await mkdir6(staging, { recursive: true });
    try {
      const contents = files.length ? await readObjects(repository, files.map((file) => file.object)) : Buffer.alloc(0);
      let offset = 0;
      for (const file of files) {
        const end = contents.indexOf(10, offset);
        const header = contents.subarray(offset, end).toString("ascii");
        if (end < 0 || header !== `${file.object} blob ${file.size}` || end + 1 + file.size >= contents.length) throw new Error("Failed to read a historical source object");
        const destination = path12.join(staging, file.path);
        await mkdir6(path12.dirname(destination), { recursive: true });
        await writeFile4(destination, contents.subarray(end + 1, end + 1 + file.size));
        offset = end + 1 + file.size + 1;
      }
      await writeFile4(path12.join(staging, ".jumplens-ready"), revision);
      try {
        await rename3(staging, directory2);
      } catch (error) {
        if (!await readFile6(path12.join(directory2, ".jumplens-ready"), "utf8").then((text) => text === revision, () => false)) throw error;
      }
      return directory2;
    } finally {
      await rm5(staging, { recursive: true, force: true });
    }
  };
  const pending = prepare().catch((error) => {
    snapshots.delete(directory2);
    throw error;
  });
  snapshots.set(directory2, pending);
  return pending;
}

// src/review-worker.ts
function registerReview(orca, currentWorkspace, serverFor) {
  const sessions = /* @__PURE__ */ new Map();
  const stateFor = (caller) => {
    const state = sessions.get(caller.panel.id);
    if (!state) throw new Error("Open the commit reader first");
    return state;
  };
  const assertCurrent = (state, generation, signal) => {
    if (state.generation !== generation || signal?.aborted) throw new Error("File changed; the analysis in progress was cancelled");
  };
  const repositoryFor = (state, input) => {
    if (typeof input !== "string" || !state.repositories.includes(input)) throw new Error("Choose a Git repository from the current workspace");
    return input;
  };
  orca.panels.handle("review-initialize", async (_input, caller) => {
    let state = sessions.get(caller.panel.id);
    if (!state) {
      const workspace = await currentWorkspace();
      state = { workspace, repositories: await gitRepositories(workspace.root), generation: 0, trusted: false };
      sessions.set(caller.panel.id, state);
    }
    return { repositories: state.repositories, workspace: state.workspace.root };
  });
  orca.panels.handle("review-history", async (input, caller) => {
    const state = stateFor(caller);
    return commitHistory(repositoryFor(state, input.repository));
  });
  orca.panels.handle("review-load", async (input, caller) => {
    const data = input;
    const state = stateFor(caller);
    const repository = repositoryFor(state, data.repository);
    if (typeof data.revision !== "string") throw new Error("Choose a commit");
    const generation = ++state.generation;
    state.commit = void 0;
    state.trusted = false;
    state.documents = void 0;
    const commit = await reviewCommit(repository, data.revision);
    assertCurrent(state, generation, caller.signal);
    state.repository = repository;
    state.commit = commit;
    return commit;
  });
  orca.panels.handle("review-file", async (input, caller) => {
    const state = stateFor(caller);
    const index = input.index;
    const commit = state.commit;
    if (!commit || !state.repository || !Number.isInteger(index) || !commit.files[Number(index)]) throw new Error("The commit files changed; choose again");
    const generation = ++state.generation;
    state.documents = void 0;
    const file = commit.files[Number(index)];
    const [before, after] = await Promise.all(["before", "after"].map((side) => revisionDocument(state.repository, commit, file, side)));
    assertCurrent(state, generation, caller.signal);
    state.documents = { before, after };
    return { before: before ?? null, after: after ?? null, generation };
  });
  orca.panels.handle("review-trust", async (input, caller) => {
    const state = stateFor(caller);
    const data = input;
    const generation = state.generation;
    if (!state.documents || !state.commit || data.generation !== generation || data.repository !== state.repository || data.revision !== state.commit.revision || data.parent !== state.commit.parent) throw new Error("The commit changed; choose again");
    if ((await currentWorkspace()).root !== state.workspace.root) throw new Error("The active workspace changed; reopen Commit Review");
    assertCurrent(state, generation, caller.signal);
    state.trusted = true;
    return { ok: true };
  });
  async function analysis(input, caller) {
    const data = input;
    const state = stateFor(caller);
    if (data.side !== "before" && data.side !== "after" || data.generation !== state.generation) throw new Error("The commit side changed; please try again");
    const document = state.documents?.[data.side];
    if (!document) throw new Error("This side of the commit has no source code");
    if (!state.trusted) throw new Error("Trust this diff before running project tools");
    const generation = state.generation;
    orca.panels.post("review-progress", { generation, message: `Analyzing the source of ${document.revision.slice(0, 8)}\u2026` }, { panel: caller.panel.id });
    const root = await revisionWorkspace(document.repository, document.revision);
    assertCurrent(state, generation, caller.signal);
    const context = await documentContext(path13.join(root, document.path), { root, selector: state.workspace.selector });
    const server = await serverFor(context, document.text);
    assertCurrent(state, generation, caller.signal);
    return { state, document, context, server, generation, root };
  }
  orca.panels.handle("review-semantic", async (input, caller) => {
    const current = await analysis(input, caller);
    const tokens = await current.server.semanticTokens?.(current.context.uri, current.document.text, caller.signal) ?? [];
    assertCurrent(current.state, current.generation, caller.signal);
    return tokens;
  });
  orca.panels.handle("review-definition", async (input, caller) => {
    const position = input.position;
    if (!position || ![position.line, position.character].every((n) => Number.isInteger(n) && n >= 0)) throw new Error("Invalid source position");
    const current = await analysis(input, caller);
    const targets = await current.server.navigate(current.context.uri, current.document.text, position, "definition", caller.signal);
    const results = [];
    for (const target of targets.slice(0, 5)) {
      let text;
      if (target.uri.startsWith("jdt:")) text = await current.server.virtualText(target.uri, caller.signal);
      else if (target.uri.startsWith("file:")) {
        try {
          text = await readSource(fileURLToPath5(target.uri), [current.root], 16e5);
        } catch {
          continue;
        }
      } else continue;
      if (text.length > 4e5) continue;
      results.push({ ...sourcePreview(text, target.range, target.uri.startsWith("file:") ? path13.relative(current.root, fileURLToPath5(target.uri)) : target.label), revision: current.document.revision });
    }
    assertCurrent(current.state, current.generation, caller.signal);
    return results;
  });
  orca.panels.handle("review-detach", (_input, caller) => {
    const state = sessions.get(caller.panel.id);
    if (state) state.generation++;
    sessions.delete(caller.panel.id);
    return { ok: true };
  });
  return () => {
    for (const state of sessions.values()) state.generation++;
    sessions.clear();
  };
}

// src/host-workspace.ts
import { realpath as realpath7 } from "node:fs/promises";
var branchName = (branch) => (branch ?? "").replace(/^refs\/heads\//, "");
function pickWorkspace(context, workspaces) {
  if (!context) return void 0;
  const local = workspaces.filter((entry) => entry.kind === "worktree" && (!entry.hostId || entry.hostId === "local"));
  const byId = context.workspaceId ? local.filter((entry) => entry.id === context.workspaceId) : [];
  if (byId.length === 1) return byId[0];
  const byName = local.filter((entry) => entry.name === context.displayName && branchName(entry.branch) === branchName(context.branch));
  return byName.length === 1 ? byName[0] : void 0;
}
async function hostActiveWorkspace(host) {
  if (!host.has("workspace.list") || !host.has("workspace.readContext")) return void 0;
  const [context, list] = await Promise.all([host.call("workspace.readContext"), host.call("workspace.list")]);
  const picked = pickWorkspace(context, list.workspaces);
  if (!picked) return void 0;
  return { root: await realpath7(picked.path), selector: `path:${picked.path}`, hostWorkspaceId: picked.id };
}

// src/worker.ts
var cleanup;
function object(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Invalid request parameters");
  return input;
}
function source(input) {
  if (typeof input !== "string" || input.length > 2 * 1024 * 1024) throw new Error("The file is too large or its content is invalid");
  return input;
}
function withLoggedHandlers(host) {
  const handle = (name, handler) => host.panels.handle(name, (async (input, caller) => {
    try {
      return await handler(input, caller);
    } catch (error) {
      host.log(`${name} failed`);
      if (error instanceof Error && ("cmd" in error || "stdout" in error || "stderr" in error)) throw new Error(errorMessage(error));
      throw error;
    }
  }));
  return { ...host, panels: { handle, post: host.panels.post.bind(host.panels) } };
}
function activate(host) {
  const orca = withLoggedHandlers(host);
  const trustedWorkspaces = /* @__PURE__ */ new Set();
  const awaitingTrust = /* @__PURE__ */ new Map();
  async function currentWorkspace() {
    return await hostActiveWorkspace(orca.host).catch(() => void 0) ?? activeWorkspace();
  }
  const sessions = /* @__PURE__ */ new Map();
  const servers = /* @__PURE__ */ new Map();
  const pending = /* @__PURE__ */ new Map();
  let navigationId = 0;
  const permitted = /* @__PURE__ */ new Map();
  const histories = /* @__PURE__ */ new Map();
  const attachVersions = /* @__PURE__ */ new Map();
  const sourceChoices = /* @__PURE__ */ new Map();
  const recents = /* @__PURE__ */ new Map();
  const searchEndpoints = createEndpointSearch();
  let runtime;
  const progressUpdates = /* @__PURE__ */ new Map();
  let progressTimer;
  function flushProgress() {
    progressTimer = void 0;
    for (const [panel, message] of [...progressUpdates].slice(0, 3)) {
      progressUpdates.delete(panel);
      orca.panels.post("progress", { message }, { panel });
    }
    if (progressUpdates.size) {
      progressTimer = setTimeout(flushProgress, 250);
      progressTimer.unref();
    }
  }
  function postProgress(panel, message) {
    progressUpdates.set(panel, message);
    if (!progressTimer) {
      progressTimer = setTimeout(flushProgress, 250);
      progressTimer.unref();
    }
  }
  const serverKey = (context) => `${languageForPath(context.path) === "java" ? "java" : "web"}:${context.root}`;
  async function serverFor(session) {
    const root = session.context.root;
    const key = serverKey(session.context);
    const serverProgress = (message) => {
      for (const [panel, current2] of sessions) if (serverKey(current2.context) === key) postProgress(panel, message);
    };
    const old = servers.get(key);
    if (old?.server.healthy) {
      old.lastUsed = Date.now();
      return old.server;
    }
    const java = languageForPath(session.context.path) === "java";
    let resolved;
    if (java) {
      if (!runtime) runtime = orca.settings.get().then(async (value) => {
        const settings = value;
        return { base: await ensureRuntime(settings, serverProgress), detect: !settings.projectJavaHome?.trim() };
      }).catch((error) => {
        runtime = void 0;
        throw error;
      });
      const { base, detect } = await runtime;
      const jdk = detect ? await detectProjectJdk(root) : void 0;
      resolved = jdk ? { ...base, projectJavaHome: jdk.home, projectJavaName: runtimeName(jdk.major) } : base;
    }
    const current = servers.get(key);
    if (current?.server.healthy) {
      current.lastUsed = Date.now();
      return current.server;
    }
    if (servers.size >= 3) {
      const oldest = [...servers].sort((a, b) => a[1].lastUsed - b[1].lastUsed)[0];
      if (oldest) {
        oldest[1].server.dispose();
        servers.delete(oldest[0]);
      }
    }
    const server = java ? new LanguageServer(root, resolved, serverProgress) : new WebLanguageServer(root, serverProgress);
    servers.set(key, { server, lastUsed: Date.now(), runtime: resolved });
    return server;
  }
  function sessionFor(context) {
    const session = sessions.get(context.panel.id);
    if (!session) throw new Error(SESSION_LOST);
    session.lastUsed = Date.now();
    return session;
  }
  function historyFor(session) {
    const key = session.context.workspace.selector;
    if (!histories.has(key)) histories.set(key, new NavigationHistory());
    return histories.get(key);
  }
  function originOf(session, range, viewport) {
    const value = object(range);
    for (const side of ["start", "end"]) {
      const point = object(value[side]);
      if (!Number.isInteger(point.line) || !Number.isInteger(point.character) || Number(point.line) < 0 || Number(point.character) < 0) throw new Error("Invalid navigation position");
    }
    let scroll;
    if (viewport && typeof viewport === "object") {
      const point = viewport;
      if (typeof point.top === "number" && typeof point.left === "number" && Number.isFinite(point.top) && Number.isFinite(point.left)) scroll = { top: Math.max(0, point.top), left: Math.max(0, point.left) };
    }
    return { uri: session.context.uri, range: value, label: path14.basename(session.context.path), ...scroll ? { viewport: scroll } : {} };
  }
  async function expectedDestination(workspace, text) {
    const wanted = text.replace(/\r\n/g, "\n");
    for (const [uri, jump] of [...pending].reverse().slice(0, 5)) {
      if (Date.now() - jump.at > 15e3) break;
      try {
        const file = await realpath8(fileURLToPath6(uri));
        if ((await readSource(file, [workspace.root])).replace(/\r\n/g, "\n") === wanted) return file;
      } catch {
      }
    }
    return void 0;
  }
  function recordJump(session, origin) {
    historyFor(session).record(origin);
    for (const [panel, other] of sessions) {
      if (other.context.workspace.selector === session.context.workspace.selector) orca.panels.post("history", historyFor(session).state, { panel });
    }
  }
  async function openFile(session, target) {
    const file = await realpath8(fileURLToPath6(target.uri));
    if (!inside(session.context.workspace.root, file)) throw new Error("The target file is not in the current workspace");
    const destination = { ...target, navigationId: ++navigationId, at: Date.now() };
    pending.set(target.uri, destination);
    while (pending.size > 100) pending.delete(pending.keys().next().value);
    const hostId = session.context.workspace.hostWorkspaceId;
    let opened = false;
    if (hostId) {
      const relative = path14.relative(session.context.workspace.root, file).split(path14.sep).join("/");
      opened = await orca.host.call("editor.open", { workspaceId: hostId, path: relative }).then(() => true, () => {
        orca.log("editor.open failed, falling back to the CLI");
        return false;
      });
    }
    if (!opened) await run(CLI, ["file", "open", file, "--line", String(target.range.start.line + 1), "--column", String(target.range.start.character + 1), "--worktree", session.context.workspace.selector, "--focus", "--json"], { timeout: 12e3, env: CLI_ENV });
    for (const [panel, other] of sessions) {
      if (other.context.uri === target.uri) orca.panels.post("reveal", { uri: target.uri, range: target.range, navigationId: destination.navigationId, ...target.viewport ? { viewport: target.viewport } : {} }, { panel });
    }
  }
  orca.panels.handle("attach", async (input, caller) => {
    const data = object(input);
    const text = source(data.text);
    const attachVersion = (attachVersions.get(caller.panel.id) ?? 0) + 1;
    attachVersions.set(caller.panel.id, attachVersion);
    orca.panels.post("progress", { message: "Identifying the current file\u2026" }, { panel: caller.panel.id });
    const started = Date.now();
    const lap = (stage) => orca.log(`attach ${stage}: ${Date.now() - started} ms`);
    const prompt = awaitingTrust.get(caller.panel.id);
    awaitingTrust.delete(caller.panel.id);
    const workspace = await currentWorkspace();
    lap("workspace");
    const approving = data.trustWorkspace !== void 0;
    if (approving && (!prompt || data.trustWorkspace !== prompt.workspace.root || workspace.root !== prompt.workspace.root)) {
      throw new Error("The workspace changed; reconnect before granting trust");
    }
    const expected = approving ? prompt.path : typeof data.path === "string" ? void 0 : await expectedDestination(workspace, text);
    const candidates = expected ? [expected] : await matchDocument(workspace.root, text, data.readOnly === true);
    lap(`candidates=${candidates.length}${expected ? " (expected target)" : ""}`);
    if (attachVersions.get(caller.panel.id) !== attachVersion) throw new Error("File changed; the previous identification was cancelled");
    sourceChoices.set(caller.panel.id, { workspace, candidates });
    const chosen = typeof data.path === "string" ? data.path : candidates.length === 1 ? candidates[0] : void 0;
    if (!chosen) {
      if (!candidates.length) throw new Error(data.readOnly === true ? "This read-only source differs from the workspace version; open the historical version from the JumpFin commit reader" : "The matching file was not found in the current workspace; save the file and reconnect");
      return { candidates: candidates.map((file) => ({ path: file, label: path14.relative(workspace.root, file) })) };
    }
    if (!candidates.includes(chosen)) throw new Error("The file match changed; choose again");
    const context = await documentContext(chosen, workspace);
    if (attachVersions.get(caller.panel.id) !== attachVersion) throw new Error("File changed; the previous identification was cancelled");
    const previous = sessions.get(caller.panel.id);
    sessions.delete(caller.panel.id);
    permitted.delete(caller.panel.id);
    if (previous && previous.context.uri !== context.uri && ![...sessions.values()].some((other) => other.context.uri === previous.context.uri)) {
      void servers.get(serverKey(previous.context))?.server.close(previous.context.uri).catch(() => orca.log("Document close failed"));
    }
    if (caller.signal.aborted) throw new Error("Request cancelled");
    if (approving) trustedWorkspaces.add(workspace.root);
    if (!trustedWorkspaces.has(workspace.root)) {
      awaitingTrust.set(caller.panel.id, context);
      return { uri: context.uri, path: context.path, trustRequired: workspace.root };
    }
    const session = { context, text, lastUsed: Date.now() };
    sessions.set(caller.panel.id, session);
    permitted.set(caller.panel.id, /* @__PURE__ */ new Set([context.uri]));
    if (!isLibrarySource(context.path)) {
      const recent = recents.get(workspace.root) ?? [];
      recents.set(workspace.root, [context.path, ...recent.filter((file) => file !== context.path)].slice(0, 40));
    }
    const location = pending.get(context.uri);
    const selection = location?.range ?? null;
    void serverFor(session).then(async (server) => {
      await server.sync(context.uri, text);
      await server.whenReady();
    }).then(() => {
      if (sessions.get(caller.panel.id) === session) orca.panels.post("server-state", { ready: true }, { panel: caller.panel.id });
    }).catch((error) => {
      orca.log("Language server startup failed");
      if (sessions.get(caller.panel.id) !== session) return;
      orca.panels.post("server-state", { ready: false, failed: true }, { panel: caller.panel.id });
      orca.panels.post("progress", { message: errorMessage(error) }, { panel: caller.panel.id });
    });
    return { uri: context.uri, path: context.path, root: context.root, selection, viewport: location?.viewport ?? null, navigationId: location?.navigationId ?? null };
  });
  orca.panels.handle("reveal-done", (input, caller) => {
    const data = object(input);
    const session = sessionFor(caller);
    const destination = pending.get(session.context.uri);
    if (data.uri === session.context.uri && destination && destination.navigationId === data.navigationId) {
      pending.delete(session.context.uri);
    }
    return { ok: true };
  });
  async function rootsFor(session) {
    if (session.roots) return session.roots;
    const workspace = session.context.workspace.root;
    const roots = await sourceRoots(workspace, servers.get(serverKey(session.context))?.runtime);
    if (roots[0] !== workspace) throw new Error("The workspace changed; reconnect before navigating");
    return session.roots = roots;
  }
  async function fileText(session, uri, roots, maxBytes = MAX_SOURCE_BYTES) {
    for (const other of sessions.values()) {
      if (other.context.workspace.root === session.context.workspace.root && other.context.uri === uri) {
        if (Buffer.byteLength(other.text) > maxBytes) throw new Error("Source exceeds preview limit");
        return other.text;
      }
    }
    return readSource(fileURLToPath6(uri), roots, maxBytes);
  }
  orca.panels.handle("preview-source", async (input, caller) => {
    const selected = object(input).path;
    const choices = sourceChoices.get(caller.panel.id);
    if (typeof selected !== "string" || !choices?.candidates.includes(selected)) throw new Error("The candidates for the current file changed; choose again");
    return sourcePreview(await readSource(selected, [choices.workspace.root]), { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } }, path14.relative(choices.workspace.root, selected));
  });
  orca.panels.handle("preview", async (input, caller) => {
    const target = object(input);
    const session = sessionFor(caller);
    if (!permitted.get(caller.panel.id)?.has(target.uri)) throw new Error("The preview target expired; query again");
    const text = target.uri.startsWith("jdt:") ? await (await serverFor(session)).virtualText(target.uri, caller.signal) : await fileText(session, target.uri, await rootsFor(session));
    return sourcePreview(text, target.range, target.label);
  });
  function authorizeResults(session, caller, targets) {
    if (caller.signal.aborted || sessions.get(caller.panel.id) !== session) throw new Error("Navigation query cancelled");
    const allowed = permitted.get(caller.panel.id);
    for (const target of targets) allowed.add(target.uri);
  }
  function fileTarget(root, file) {
    const label = path14.relative(root, file);
    const point = { line: 0, character: 0 };
    return { uri: pathToFileURL5(file).href, label, symbol: path14.basename(file), module: moduleOf(root, label), range: { start: point, end: point } };
  }
  orca.panels.handle("files", async (input, caller) => {
    const session = sessionFor(caller);
    const query = object(input).query;
    if (typeof query !== "string" || query.length > 300) throw new Error("Invalid file search query");
    const files = (await sourceFiles(session.context.workspace.root)).filter((file) => !isLibrarySource(file));
    const targets = searchTargets(files.map((file) => fileTarget(session.context.workspace.root, file)), query);
    const shown = targets.slice(0, 100);
    authorizeResults(session, caller, shown);
    return { targets: shown, total: targets.length };
  });
  orca.panels.handle("endpoints", async (input, caller) => {
    const session = sessionFor(caller);
    const query = object(input).query;
    if (typeof query !== "string" || query.length > 300) throw new Error("Invalid endpoint search query");
    const result = await searchEndpoints(session.context.workspace.root, query, caller.signal);
    authorizeResults(session, caller, result.targets);
    return result;
  });
  orca.panels.handle("recent", async (_input, caller) => {
    const session = sessionFor(caller);
    const root = session.context.workspace.root;
    const targets = [];
    for (const file of recents.get(root) ?? []) {
      if (file === session.context.path) continue;
      const resolved = await realpath8(file).catch(() => void 0);
      if (resolved === file && inside(root, file)) targets.push(fileTarget(root, file));
    }
    authorizeResults(session, caller, targets);
    return { targets };
  });
  orca.panels.handle("structure", async (input, caller) => {
    const session = sessionFor(caller);
    const text = source(object(input).text);
    session.text = text;
    const server = await serverFor(session);
    const targets = await server.symbols?.(session.context.uri, text, caller.signal) ?? [];
    if (session.text !== text) return { targets: [] };
    authorizeResults(session, caller, targets);
    return { targets };
  });
  orca.panels.handle("callers", async (input, caller) => {
    const session = sessionFor(caller);
    const data = object(input);
    const text = source(data.text);
    const { line, character } = object(data.position);
    if (typeof line !== "number" || typeof character !== "number" || !Number.isInteger(line) || !Number.isInteger(character) || line < 0 || character < 0) throw new Error("Invalid position");
    session.text = text;
    const server = await serverFor(session);
    const targets = uniqueTargets(await server.incomingCalls?.(session.context.uri, text, { line, character }, caller.signal) ?? []).slice(0, 200);
    const roots = await rootsFor(session);
    await describeTargets(targets, session.context.workspace.root, (uri, limit) => fileText(session, uri, roots, limit), caller.signal);
    if (session.text !== text) return { targets: [] };
    authorizeResults(session, caller, targets);
    return { targets };
  });
  orca.panels.handle("sync", async (input, caller) => {
    const session = sessionFor(caller);
    session.text = source(object(input).text);
    await (await serverFor(session)).sync(session.context.uri, session.text);
    return { ok: true };
  });
  orca.panels.handle("semantic", async (input, caller) => {
    const session = sessionFor(caller);
    const text = source(object(input).text);
    session.text = text;
    const server = await serverFor(session);
    const tokens = await server.semanticTokens?.(session.context.uri, text, caller.signal) ?? [];
    if (sessions.get(caller.panel.id) !== session || session.text !== text) return [];
    return tokens;
  });
  const disposeReview = registerReview(orca, currentWorkspace, (context, text) => serverFor({ context, text, lastUsed: Date.now() }));
  orca.panels.handle("navigate", async (input, caller) => {
    const navigationStarted = Date.now();
    const data = object(input);
    const session = sessionFor(caller);
    const text = source(data.text);
    const position = object(data.position);
    const kind = data.kind;
    if (!["definition", "implementation", "references", "typeDefinition"].includes(kind) || !Number.isInteger(position.line) || !Number.isInteger(position.character) || Number(position.line) < 0 || Number(position.character) < 0) throw new Error("Invalid jump position");
    session.text = text;
    const server = await serverFor(session);
    const point = { line: Number(position.line), character: Number(position.character) };
    let effectiveKind = kind;
    let targets = uniqueTargets(await server.navigate(session.context.uri, text, point, kind, caller.signal));
    const only = targets.length === 1 ? targets[0] : void 0;
    if (kind === "definition" && only?.uri === session.context.uri && (point.line > only.range.start.line || point.line === only.range.start.line && point.character >= only.range.start.character) && (point.line < only.range.end.line || point.line === only.range.end.line && point.character < only.range.end.character)) {
      effectiveKind = "references";
      targets = uniqueTargets(await server.navigate(session.context.uri, text, point, "references", caller.signal));
    }
    if (sessions.get(caller.panel.id) !== session) throw new Error("File changed; the previous navigation query was cancelled");
    orca.log(`${kind}: ${targets.length} results (${Date.now() - navigationStarted} ms)`);
    const roots = await rootsFor(session);
    const injection = effectiveKind === "implementation" && targets.length > 1 && languageForPath(session.context.path) === "java" ? { name: injectionName(text.split(/\r?\n/)[point.line] ?? "", point.character) } : void 0;
    await describeTargets(targets, session.context.workspace.root, (uri, limit) => fileText(session, uri, roots, limit), caller.signal, injection);
    authorizeResults(session, caller, targets);
    return { targets, kind: effectiveKind };
  });
  orca.panels.handle("open", async (input, caller) => {
    const openStarted = Date.now();
    const data = object(input);
    const session = sessionFor(caller);
    const target = data;
    if (typeof target.uri !== "string" || !permitted.get(caller.panel.id)?.has(target.uri)) throw new Error("The target does not belong to the results of this navigation query");
    const range = object(target.range);
    const start = object(range.start);
    if (!Number.isInteger(start.line) || !Number.isInteger(start.character) || Number(start.line) < 0 || Number(start.character) < 0) throw new Error("Invalid target position");
    const asLibraryTab = async (text) => {
      try {
        const origin2 = originOf(session, data.origin, data.originViewport);
        const copy = librarySourcePath(session.context.workspace.root, target.uri);
        await writeLibrarySource(session.context.workspace.root, copy, text);
        await excludeFromGit(session.context.workspace.root);
        await openFile(session, { ...target, uri: pathToFileURL5(copy).href });
        orca.log(`Library source opened (${Date.now() - openStarted} ms)`);
        recordJump(session, origin2);
        return { opened: true };
      } catch {
        orca.log("Could not open the source as a tab, showing it in the panel");
        return { virtual: true, text, uri: target.uri, range: target.range, label: target.label };
      }
    };
    if (target.uri.startsWith("jdt:")) return asLibraryTab(await (await serverFor(session)).virtualText(target.uri, caller.signal));
    if (!target.uri.startsWith("file:")) throw new Error("The current target document type is not supported");
    const file = await realpath8(fileURLToPath6(target.uri));
    if (!inside(session.context.workspace.root, file)) return asLibraryTab(await readSource(file, await rootsFor(session)));
    const origin = originOf(session, data.origin, data.originViewport);
    await openFile(session, target);
    orca.log(`Source opened (${Date.now() - openStarted} ms)`);
    recordJump(session, origin);
    return { opened: true };
  });
  orca.panels.handle("keepalive", () => ({ ok: true }));
  orca.panels.handle("hover", async (input, caller) => {
    const session = sessions.get(caller.panel.id);
    if (!session || caller.signal.aborted) return null;
    const entry = servers.get(serverKey(session.context));
    if (!entry?.server.analysisReady || !entry.server.hover) return null;
    const position = object(object(input).position);
    if (!Number.isInteger(position.line) || !Number.isInteger(position.character) || Number(position.line) < 0 || Number(position.character) < 0) throw new Error("Invalid position");
    session.lastUsed = entry.lastUsed = Date.now();
    const text = session.text;
    try {
      const result = await entry.server.hover(session.context.uri, text, { line: Number(position.line), character: Number(position.character) }, caller.signal);
      return sessions.get(caller.panel.id) === session && session.text === text ? result : null;
    } catch (error) {
      if (caller.signal.aborted) return null;
      throw error;
    }
  });
  orca.panels.handle("completion", async (input, caller) => {
    const session = sessions.get(caller.panel.id);
    if (!session || caller.signal.aborted || isLibrarySource(session.context.path)) return [];
    const entry = servers.get(serverKey(session.context));
    if (!entry?.server.complete || !entry.server.analysisReady) return [];
    const data = object(input);
    const { line, character } = object(data.position);
    if (typeof line !== "number" || typeof character !== "number" || !Number.isInteger(line) || !Number.isInteger(character) || line < 0 || character < 0) throw new Error("Invalid completion position");
    const triggerCharacter = typeof data.triggerCharacter === "string" && data.triggerCharacter.length === 1 ? data.triggerCharacter : void 0;
    const text = session.text;
    session.lastUsed = entry.lastUsed = Date.now();
    try {
      const result = await entry.server.complete(session.context.uri, text, { position: { line, character }, triggerCharacter }, caller.signal);
      return !caller.signal.aborted && sessions.get(caller.panel.id) === session && session.text === text ? result : [];
    } catch (error) {
      if (caller.signal.aborted) return [];
      throw error;
    }
  });
  orca.panels.handle("probe", async (input, caller) => {
    const session = sessionFor(caller);
    const position = object(object(input).position);
    if (!Number.isInteger(position.line) || !Number.isInteger(position.character) || Number(position.line) < 0 || Number(position.character) < 0) throw new Error("Invalid position");
    const server = servers.get(serverKey(session.context))?.server;
    if (!server?.analysisReady) return { ok: false };
    const targets = await server.navigate(session.context.uri, session.text, { line: Number(position.line), character: Number(position.character) }, "definition", caller.signal);
    return { ok: targets.length > 0 };
  });
  orca.panels.handle("history-state", (_input, caller) => historyFor(sessionFor(caller)).state);
  orca.panels.handle("history", async (input, caller) => {
    const data = object(input);
    if (data.direction !== "back" && data.direction !== "forward") throw new Error("Invalid navigation direction");
    const session = sessionFor(caller);
    const history = historyFor(session);
    const destination = history.peek(data.direction);
    if (destination) await openFile(session, destination);
    const target = destination ? history.move(data.direction, originOf(session, data.origin, data.viewport)) : void 0;
    for (const [panel, other] of sessions) {
      if (other.context.workspace.selector === session.context.workspace.selector) orca.panels.post("history", history.state, { panel });
    }
    return { target: target ?? null };
  });
  orca.panels.handle("restart", async (_input, caller) => {
    const session = sessionFor(caller);
    const current = servers.get(serverKey(session.context))?.server;
    servers.delete(serverKey(session.context));
    if (current) await (current.terminate?.() ?? Promise.resolve(current.dispose()));
    runtime = void 0;
    for (const current2 of sessions.values()) current2.roots = void 0;
    await (await serverFor(session)).sync(session.context.uri, session.text);
    return { ok: true };
  });
  orca.panels.handle("detach", async (_input, caller) => {
    const session = sessions.get(caller.panel.id);
    sessions.delete(caller.panel.id);
    progressUpdates.delete(caller.panel.id);
    permitted.delete(caller.panel.id);
    attachVersions.delete(caller.panel.id);
    awaitingTrust.delete(caller.panel.id);
    sourceChoices.delete(caller.panel.id);
    if (session && ![...sessions.values()].some((other) => other.context.uri === session.context.uri)) await servers.get(serverKey(session.context))?.server.close(session.context.uri);
    return { ok: true };
  });
  const timer = setInterval(() => {
    const cutoff = Date.now() - 8 * 60 * 6e4;
    for (const [root, entry] of servers) if (entry.lastUsed < cutoff) {
      entry.server.dispose();
      servers.delete(root);
    }
  }, 6e4);
  timer.unref();
  cleanup = () => {
    clearInterval(timer);
    clearTimeout(progressTimer);
    progressUpdates.clear();
    disposeReview();
    for (const { server } of servers.values()) server.dispose();
    servers.clear();
    sessions.clear();
  };
}
function deactivate() {
  cleanup?.();
  cleanup = void 0;
}
export {
  deactivate,
  activate as default
};
