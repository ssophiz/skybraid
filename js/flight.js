//region block: polyfills
if (typeof Math.imul === 'undefined') {
  Math.imul = function imul(a, b) {
    return (a & 4.29490176E9) * (b & 65535) + (a & 65535) * (b | 0) | 0;
  };
}
if (typeof Array.prototype.fill === 'undefined') {
  // Polyfill from https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fill#Polyfill
  Object.defineProperty(Array.prototype, 'fill', {value: function (value) {
    // Steps 1-2.
    if (this == null) {
      throw new TypeError('this is null or not defined');
    }
    var O = Object(this); // Steps 3-5.
    var len = O.length >>> 0; // Steps 6-7.
    var start = arguments[1];
    var relativeStart = start >> 0; // Step 8.
    var k = relativeStart < 0 ? Math.max(len + relativeStart, 0) : Math.min(relativeStart, len); // Steps 9-10.
    var end = arguments[2];
    var relativeEnd = end === undefined ? len : end >> 0; // Step 11.
    var finalValue = relativeEnd < 0 ? Math.max(len + relativeEnd, 0) : Math.min(relativeEnd, len); // Step 12.
    while (k < finalValue) {
      O[k] = value;
      k++;
    }
    ; // Step 13.
    return O;
  }});
}
[Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, Float64Array].forEach(function (TypedArray) {
  if (typeof TypedArray.prototype.fill === 'undefined') {
    Object.defineProperty(TypedArray.prototype, 'fill', {value: Array.prototype.fill});
  }
});
//endregion
var flight = function (_) {
  'use strict';
  //region block: imports
  var imul = Math.imul;
  //endregion
  //region block: pre-declaration
  class Unit {
    toString() {
      return 'kotlin.Unit';
    }
  }
  class Exception extends Error {
    static new_kotlin_Exception_f32mds_k$() {
      var $this = createThis(this);
      init_kotlin_Exception($this);
      setPropertiesToThrowableInstance($this);
      return $this;
    }
    static new_kotlin_Exception_hsqbop_k$(message) {
      var $this = createThis(this);
      init_kotlin_Exception($this);
      setPropertiesToThrowableInstance($this, message);
      return $this;
    }
  }
  class RuntimeException extends Exception {
    static new_kotlin_RuntimeException_29f9zq_k$() {
      var $this = this.new_kotlin_Exception_f32mds_k$();
      init_kotlin_RuntimeException($this);
      return $this;
    }
    static new_kotlin_RuntimeException_xu1s8h_k$(message) {
      var $this = this.new_kotlin_Exception_hsqbop_k$(message);
      init_kotlin_RuntimeException($this);
      return $this;
    }
  }
  class IllegalArgumentException extends RuntimeException {
    static new_kotlin_IllegalArgumentException_pv5o3f_k$() {
      var $this = this.new_kotlin_RuntimeException_29f9zq_k$();
      init_kotlin_IllegalArgumentException($this);
      return $this;
    }
    static new_kotlin_IllegalArgumentException_sfqr8_k$(message) {
      var $this = this.new_kotlin_RuntimeException_xu1s8h_k$(message);
      init_kotlin_IllegalArgumentException($this);
      return $this;
    }
  }
  class IndexOutOfBoundsException extends RuntimeException {
    static new_kotlin_IndexOutOfBoundsException_cc7xqw_k$() {
      var $this = this.new_kotlin_RuntimeException_29f9zq_k$();
      init_kotlin_IndexOutOfBoundsException($this);
      return $this;
    }
    static new_kotlin_IndexOutOfBoundsException_ddr8db_k$(message) {
      var $this = this.new_kotlin_RuntimeException_xu1s8h_k$(message);
      init_kotlin_IndexOutOfBoundsException($this);
      return $this;
    }
  }
  class Companion {
    constructor() {
      this.maxArraySize_1 = 2147483639;
    }
    checkRangeIndexes_mmy49x_k$(fromIndex, toIndex, size) {
      if (fromIndex < 0 || toIndex > size) {
        throw IndexOutOfBoundsException.new_kotlin_IndexOutOfBoundsException_ddr8db_k$('fromIndex: ' + fromIndex + ', toIndex: ' + toIndex + ', size: ' + size);
      }
      if (fromIndex > toIndex) {
        throw IllegalArgumentException.new_kotlin_IllegalArgumentException_sfqr8_k$('fromIndex: ' + fromIndex + ' > toIndex: ' + toIndex);
      }
    }
  }
  //endregion
  function implement(interfaces) {
    var maxSize = 1;
    var masks = [];
    var inductionVariable = 0;
    var last = interfaces.length;
    while (inductionVariable < last) {
      var i = interfaces[inductionVariable];
      inductionVariable = inductionVariable + 1 | 0;
      var currentSize = maxSize;
      var tmp0_elvis_lhs = i.prototype.$imask$;
      var imask = tmp0_elvis_lhs == null ? i.$imask$ : tmp0_elvis_lhs;
      if (!(imask == null)) {
        masks.push(imask);
        currentSize = imask.length;
      }
      var iid = i.$metadata$.iid;
      var tmp;
      if (iid == null) {
        tmp = null;
      } else {
        // Inline function 'kotlin.let' call
        tmp = bitMaskWith(iid);
      }
      var iidImask = tmp;
      if (!(iidImask == null)) {
        masks.push(iidImask);
        currentSize = Math.max(currentSize, iidImask.length);
      }
      if (currentSize > maxSize) {
        maxSize = currentSize;
      }
    }
    return compositeBitMask(maxSize, masks);
  }
  function bitMaskWith(activeBit) {
    var numberIndex = activeBit >> 5;
    var intArray = new Int32Array(numberIndex + 1 | 0);
    var positionInNumber = activeBit & 31;
    var numberWithSettledBit = 1 << positionInNumber;
    intArray[numberIndex] = intArray[numberIndex] | numberWithSettledBit;
    return intArray;
  }
  function compositeBitMask(capacity, masks) {
    var tmp = 0;
    var tmp_0 = new Int32Array(capacity);
    while (tmp < capacity) {
      var tmp_1 = tmp;
      var result = 0;
      var inductionVariable = 0;
      var last = masks.length;
      while (inductionVariable < last) {
        var mask = masks[inductionVariable];
        inductionVariable = inductionVariable + 1 | 0;
        if (tmp_1 < mask.length) {
          result = result | mask[tmp_1];
        }
      }
      tmp_0[tmp_1] = result;
      tmp = tmp + 1 | 0;
    }
    return tmp_0;
  }
  function defineProp(obj, name, getter, setter) {
    return Object.defineProperty(obj, name, {configurable: true, get: getter, set: setter});
  }
  function equals(obj1, obj2) {
    if (obj1 == null) {
      return obj2 == null;
    }
    if (obj2 == null) {
      return false;
    }
    if (typeof obj1 === 'object' && typeof obj1.equals === 'function') {
      return obj1.equals(obj2);
    }
    if (obj1 !== obj1) {
      return obj2 !== obj2;
    }
    if (typeof obj1 === 'number' && typeof obj2 === 'number') {
      var tmp;
      if (obj1 === obj2) {
        var tmp_0;
        if (obj1 !== 0) {
          tmp_0 = true;
        } else {
          // Inline function 'kotlin.js.asDynamic' call
          var tmp_1 = 1 / obj1;
          // Inline function 'kotlin.js.asDynamic' call
          tmp_0 = tmp_1 === 1 / obj2;
        }
        tmp = tmp_0;
      } else {
        tmp = false;
      }
      return tmp;
    }
    return obj1 === obj2;
  }
  function captureStack(instance, constructorFunction) {
    if (Error.captureStackTrace != null) {
      Error.captureStackTrace(instance, constructorFunction);
    } else {
      // Inline function 'kotlin.js.asDynamic' call
      instance.stack = (new Error()).stack;
    }
  }
  function protoOf(constructor) {
    return constructor.prototype;
  }
  function createThis(ctor, box) {
    var self_0 = Object.create(ctor.prototype);
    boxApply(self_0, box);
    return self_0;
  }
  function boxApply(self_0, box) {
    if (box !== VOID) {
      Object.assign(self_0, box);
    }
  }
  function setPropertiesToThrowableInstance(this_, message, cause) {
    var errorInfo = calculateErrorInfo(Object.getPrototypeOf(this_));
    if ((errorInfo & 1) === 0) {
      var tmp;
      if (message == null) {
        var tmp_0;
        if (!(message === null)) {
          var tmp1_elvis_lhs = cause == null ? null : cause.toString();
          tmp_0 = tmp1_elvis_lhs == null ? VOID : tmp1_elvis_lhs;
        } else {
          tmp_0 = VOID;
        }
        tmp = tmp_0;
      } else {
        tmp = message;
      }
      this_.message = tmp;
    }
    if ((errorInfo & 2) === 0) {
      this_.cause = cause;
    }
    this_.name = Object.getPrototypeOf(this_).constructor.name;
  }
  function createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity) {
    var undef = VOID;
    var iid = kind === 'interface' ? generateInterfaceId() : VOID;
    return {kind: kind, simpleName: name, associatedObjectKey: associatedObjectKey, associatedObjects: associatedObjects, suspendArity: suspendArity, $kClass$: undef, defaultConstructor: defaultConstructor, iid: iid};
  }
  function generateInterfaceId() {
    if (globalInterfaceId === VOID) {
      globalInterfaceId = 0;
    }
    // Inline function 'kotlin.js.unsafeCast' call
    globalInterfaceId = globalInterfaceId + 1 | 0;
    // Inline function 'kotlin.js.unsafeCast' call
    return globalInterfaceId;
  }
  var globalInterfaceId;
  function initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
    if (!(parent == null)) {
      ctor.prototype = Object.create(parent.prototype);
      ctor.prototype.constructor = ctor;
    }
    var metadata = createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity);
    ctor.$metadata$ = metadata;
    if (!(interfaces == null)) {
      var receiver = !equals(metadata.iid, VOID) ? ctor : ctor.prototype;
      receiver.$imask$ = implement(interfaces);
    }
  }
  function initMetadataForClass(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
    var kind = 'class';
    initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
  }
  function initMetadataForObject(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
    var kind = 'object';
    initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
  }
  function initMetadataForLambda(ctor, parent, interfaces, suspendArity) {
    initMetadataForClass(ctor, 'Lambda', VOID, parent, interfaces, suspendArity, VOID, VOID);
  }
  function initMetadataForCoroutine(ctor, parent, interfaces, suspendArity) {
    initMetadataForClass(ctor, 'Coroutine', VOID, parent, interfaces, suspendArity, VOID, VOID);
  }
  function initMetadataForFunctionReference(ctor, parent, interfaces, suspendArity) {
    initMetadataForClass(ctor, 'FunctionReference', VOID, parent, interfaces, suspendArity, VOID, VOID);
  }
  function initMetadataForCompanion(ctor, parent, interfaces, suspendArity) {
    initMetadataForObject(ctor, 'Companion', VOID, parent, interfaces, suspendArity, VOID, VOID);
  }
  function calculateErrorInfo(proto) {
    var tmp0_safe_receiver = proto.constructor;
    var metadata = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.$metadata$;
    var tmp2_safe_receiver = metadata == null ? null : metadata.errorInfo;
    if (tmp2_safe_receiver == null)
      null;
    else {
      // Inline function 'kotlin.let' call
      return tmp2_safe_receiver;
    }
    var result = 0;
    if (hasProp(proto, 'message'))
      result = result | 1;
    if (hasProp(proto, 'cause'))
      result = result | 2;
    if (!(result === 3)) {
      var parentProto = getPrototypeOf(proto);
      if (parentProto != Error.prototype) {
        result = result | calculateErrorInfo(parentProto);
      }
    }
    if (!(metadata == null)) {
      metadata.errorInfo = result;
    }
    return result;
  }
  function hasProp(proto, propName) {
    return proto.hasOwnProperty(propName);
  }
  function getPrototypeOf(obj) {
    return Object.getPrototypeOf(obj);
  }
  function get_VOID() {
    _init_properties_void_kt__3zg9as();
    return VOID;
  }
  var VOID;
  var properties_initialized_void_kt_e4ret2;
  function _init_properties_void_kt__3zg9as() {
    if (!properties_initialized_void_kt_e4ret2) {
      properties_initialized_void_kt_e4ret2 = true;
      VOID = void 0;
    }
  }
  function fill(_this__u8e3s4, element, fromIndex, toIndex) {
    fromIndex = fromIndex === VOID ? 0 : fromIndex;
    toIndex = toIndex === VOID ? _this__u8e3s4.length : toIndex;
    Companion_instance.checkRangeIndexes_mmy49x_k$(fromIndex, toIndex, _this__u8e3s4.length);
    // Inline function 'kotlin.js.nativeFill' call
    // Inline function 'kotlin.js.asDynamic' call
    _this__u8e3s4.fill(element, fromIndex, toIndex);
  }
  function fill_0(_this__u8e3s4, element, fromIndex, toIndex) {
    fromIndex = fromIndex === VOID ? 0 : fromIndex;
    toIndex = toIndex === VOID ? _this__u8e3s4.length : toIndex;
    Companion_instance.checkRangeIndexes_mmy49x_k$(fromIndex, toIndex, _this__u8e3s4.length);
    // Inline function 'kotlin.js.nativeFill' call
    // Inline function 'kotlin.js.asDynamic' call
    _this__u8e3s4.fill(element, fromIndex, toIndex);
  }
  var Unit_instance;
  function Unit_getInstance() {
    return Unit_instance;
  }
  function init_kotlin_Exception(_this__u8e3s4) {
    captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_1);
  }
  function init_kotlin_IllegalArgumentException(_this__u8e3s4) {
    captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_3);
  }
  function init_kotlin_RuntimeException(_this__u8e3s4) {
    captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_2);
  }
  function init_kotlin_IndexOutOfBoundsException(_this__u8e3s4) {
    captureStack(_this__u8e3s4, _this__u8e3s4.$throwableCtor_3);
  }
  var Companion_instance;
  function Companion_getInstance() {
    return Companion_instance;
  }
  function checkIn(held) {
    return checkIn_0(held);
  }
  function together() {
    return together_0();
  }
  function start(day, solo) {
    return start_0(day, solo);
  }
  function tick(held) {
    return tick_0(held);
  }
  function position(p) {
    return position_0(p);
  }
  function velocity(p) {
    return velocity_0(p);
  }
  function elapsed() {
    return elapsed_0();
  }
  function count() {
    return count_0();
  }
  function points() {
    return points_0();
  }
  function streak() {
    return streak_0();
  }
  function longest() {
    return longest_0();
  }
  function linked() {
    return linked_0();
  }
  function perfect() {
    return perfect_0();
  }
  function flashes() {
    return flashes_0();
  }
  function result(i) {
    return result_0(i);
  }
  function target(i) {
    return target_0(i);
  }
  function timeAt(i) {
    return timeAt_0(i);
  }
  function duration() {
    return duration_0();
  }
  function size() {
    return size_0();
  }
  function set_lock(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    lock = _set____db54di;
  }
  function get_lock() {
    _init_properties_FlightPlan_kt__qssijr();
    return lock;
  }
  var lock;
  function get_due() {
    _init_properties_FlightPlan_kt__qssijr();
    return due;
  }
  var due;
  function get_gates() {
    _init_properties_FlightPlan_kt__qssijr();
    return gates;
  }
  var gates;
  function get_results() {
    _init_properties_FlightPlan_kt__qssijr();
    return results;
  }
  var results;
  function get_pos() {
    _init_properties_FlightPlan_kt__qssijr();
    return pos;
  }
  var pos;
  function get_vel() {
    _init_properties_FlightPlan_kt__qssijr();
    return vel;
  }
  var vel;
  function set_clock(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    clock = _set____db54di;
  }
  function get_clock() {
    _init_properties_FlightPlan_kt__qssijr();
    return clock;
  }
  var clock;
  function set_passed(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    passed = _set____db54di;
  }
  function get_passed() {
    _init_properties_FlightPlan_kt__qssijr();
    return passed;
  }
  var passed;
  function set_total(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    total = _set____db54di;
  }
  function get_total() {
    _init_properties_FlightPlan_kt__qssijr();
    return total;
  }
  var total;
  function set_pairs(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    pairs = _set____db54di;
  }
  function get_pairs() {
    _init_properties_FlightPlan_kt__qssijr();
    return pairs;
  }
  var pairs;
  function set_chain(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    chain = _set____db54di;
  }
  function get_chain() {
    _init_properties_FlightPlan_kt__qssijr();
    return chain;
  }
  var chain;
  function set_high(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    high = _set____db54di;
  }
  function get_high() {
    _init_properties_FlightPlan_kt__qssijr();
    return high;
  }
  var high;
  function set_ai(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    ai = _set____db54di;
  }
  function get_ai() {
    _init_properties_FlightPlan_kt__qssijr();
    return ai;
  }
  var ai;
  function set_rng(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    rng = _set____db54di;
  }
  function get_rng() {
    _init_properties_FlightPlan_kt__qssijr();
    return rng;
  }
  var rng;
  function set_clean(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    clean = _set____db54di;
  }
  function get_clean() {
    _init_properties_FlightPlan_kt__qssijr();
    return clean;
  }
  var clean;
  function set_snaps(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    snaps = _set____db54di;
  }
  function get_snaps() {
    _init_properties_FlightPlan_kt__qssijr();
    return snaps;
  }
  var snaps;
  function set_previous(_set____db54di) {
    _init_properties_FlightPlan_kt__qssijr();
    previous = _set____db54di;
  }
  function get_previous() {
    _init_properties_FlightPlan_kt__qssijr();
    return previous;
  }
  var previous;
  function get_movedAt() {
    _init_properties_FlightPlan_kt__qssijr();
    return movedAt;
  }
  var movedAt;
  function get_changes() {
    _init_properties_FlightPlan_kt__qssijr();
    return changes;
  }
  var changes;
  function checkIn_0(held) {
    _init_properties_FlightPlan_kt__qssijr();
    var tmp;
    if ((held & 3) === 3) {
      // Inline function 'kotlin.comparisons.minOf' call
      var b = get_lock() + 1 | 0;
      tmp = Math.min(60, b);
    } else {
      tmp = 0;
    }
    set_lock(tmp);
    return get_lock() === 60;
  }
  function together_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return get_lock() / 60;
  }
  function roll(n) {
    _init_properties_FlightPlan_kt__qssijr();
    set_rng(imul(get_rng(), 1664525) + 1013904223 | 0);
    return (get_rng() >>> 10 | 0) % n | 0;
  }
  function start_0(day, solo) {
    _init_properties_FlightPlan_kt__qssijr();
    set_lock(0);
    set_ai(solo);
    set_clock(0);
    set_total(0);
    set_pairs(0);
    set_passed(0);
    set_chain(0);
    set_high(0);
    set_clean(0);
    set_previous(0);
    set_snaps(0);
    fill(get_movedAt(), 0);
    fill(get_changes(), 0);
    set_rng(day ^ 144711);
    fill_0(get_pos(), 0.0);
    fill_0(get_vel(), 0.0);
    fill(get_results(), -1);
    // Inline function 'kotlin.intArrayOf' call
    var cues = new Int32Array([3, 0, 1, 2]);
    var t = 252;
    var inductionVariable = 0;
    if (inductionVariable < 20)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        if (i > 0) {
          var tmp = t;
          t = tmp + ((1 <= i ? i <= 6 : false) ? 204 : (7 <= i ? i <= 13 : false) ? 169 : 142) | 0;
        }
        get_due()[i] = t;
        if (i > 0 && (i % 4 | 0) === 0) {
          var inductionVariable_0 = 3;
          if (1 <= inductionVariable_0)
            do {
              var j = inductionVariable_0;
              inductionVariable_0 = inductionVariable_0 + -1 | 0;
              var k = roll(j + 1 | 0);
              var previous = cues[j];
              cues[j] = cues[k];
              cues[k] = previous;
            }
             while (1 <= inductionVariable_0);
          if (cues[0] === get_gates()[i - 1 | 0]) {
            var swap = cues[0];
            cues[0] = cues[1];
            cues[1] = swap;
          }
        }
        get_gates()[i] = cues[i % 4 | 0];
      }
       while (inductionVariable < 20);
  }
  function tick_0(held) {
    _init_properties_FlightPlan_kt__qssijr();
    if (get_clock() >= 3600)
      return 0;
    var _unary__edvuaz = get_clock();
    set_clock(_unary__edvuaz + 1 | 0);
    var inductionVariable = 0;
    if (inductionVariable <= 1)
      do {
        var p = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var key = 1 << p;
        var active = p === 1 && get_ai() && get_passed() < 20 ? get_gates()[get_passed()] : held;
        if (!(((get_previous() ^ held) & key) === 0)) {
          get_movedAt()[p] = get_clock();
          var _array__4zh2yp = get_changes();
          _array__4zh2yp[p] = _array__4zh2yp[p] + 1 | 0;
        }
        var target = !((active & key) === 0) ? 1.0 : 0.0;
        var _array__4zh2yp_0 = get_vel();
        _array__4zh2yp_0[p] = _array__4zh2yp_0[p] + (360.0 * (target - get_pos()[p]) - 34.0 * get_vel()[p]) / 120.0;
        var _array__4zh2yp_1 = get_pos();
        _array__4zh2yp_1[p] = _array__4zh2yp_1[p] + get_vel()[p] / 120.0;
      }
       while (inductionVariable <= 1);
    set_previous(held);
    if (get_passed() >= 20 || !(get_clock() === get_due()[get_passed()]))
      return 0;
    var bits = 0;
    var perfect = true;
    var gain = 0;
    var changed = get_gates()[get_passed()] ^ (get_passed() === 0 ? 0 : get_gates()[get_passed() - 1 | 0]);
    var snap = !((changed & (get_ai() ? 1 : 3)) === 0);
    var inductionVariable_0 = 0;
    if (inductionVariable_0 <= 1)
      do {
        var p_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        var key_0 = 1 << p_0;
        var goal = !((get_gates()[get_passed()] & key_0) === 0) ? 1.0 : 0.0;
        // Inline function 'kotlin.math.abs' call
        var x = goal - get_pos()[p_0];
        var error = Math.abs(x);
        if (error <= 0.255) {
          bits = bits | key_0;
          if (!get_ai() || p_0 === 0)
            gain = gain + (get_ai() ? 200 : 100) | 0;
        }
        if (error > 0.075)
          perfect = false;
        if (p_0 === 0 || !get_ai()) {
          if ((changed & key_0) === 0) {
            if (get_changes()[p_0] > 0)
              snap = false;
          } else {
            var tmp;
            if (!(get_changes()[p_0] === 1)) {
              tmp = true;
            } else {
              var containsArg = get_clock() - get_movedAt()[p_0] | 0;
              tmp = !(20 <= containsArg ? containsArg <= 60 : false);
            }
            if (tmp)
              snap = false;
          }
        }
      }
       while (inductionVariable_0 <= 1);
    if (bits === 3) {
      var _unary__edvuaz_0 = get_pairs();
      set_pairs(_unary__edvuaz_0 + 1 | 0);
      var _unary__edvuaz_1 = get_chain();
      set_chain(_unary__edvuaz_1 + 1 | 0);
      if (get_chain() > get_high()) {
        set_high(get_chain());
      }
      var tmp_0 = gain;
      // Inline function 'kotlin.comparisons.minOf' call
      var b = get_chain();
      var tmp$ret$1 = Math.min(5, b);
      gain = tmp_0 + (50 + imul(10, tmp$ret$1) | 0) | 0;
      if (perfect) {
        gain = gain + 50 | 0;
        var _unary__edvuaz_2 = get_clean();
        set_clean(_unary__edvuaz_2 + 1 | 0);
        bits = bits | 4;
      }
      if (snap) {
        gain = gain + 100 | 0;
        var _unary__edvuaz_3 = get_snaps();
        set_snaps(_unary__edvuaz_3 + 1 | 0);
        bits = bits | 8;
      }
    } else {
      set_chain(0);
    }
    fill(get_changes(), 0);
    get_results()[get_passed()] = bits;
    var _unary__edvuaz_4 = get_passed();
    set_passed(_unary__edvuaz_4 + 1 | 0);
    set_total(get_total() + gain | 0);
    return gain;
  }
  function position_0(p) {
    _init_properties_FlightPlan_kt__qssijr();
    return get_pos()[p];
  }
  function velocity_0(p) {
    _init_properties_FlightPlan_kt__qssijr();
    return get_vel()[p];
  }
  function elapsed_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return get_clock();
  }
  function count_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return get_passed();
  }
  function points_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return get_total();
  }
  function streak_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return get_chain();
  }
  function longest_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return get_high();
  }
  function linked_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return get_pairs();
  }
  function perfect_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return get_clean();
  }
  function flashes_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return get_snaps();
  }
  function result_0(i) {
    _init_properties_FlightPlan_kt__qssijr();
    return get_results()[i];
  }
  function target_0(i) {
    _init_properties_FlightPlan_kt__qssijr();
    return get_gates()[i];
  }
  function timeAt_0(i) {
    _init_properties_FlightPlan_kt__qssijr();
    return get_due()[i];
  }
  function duration_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return 3600;
  }
  function size_0() {
    _init_properties_FlightPlan_kt__qssijr();
    return 20;
  }
  var properties_initialized_FlightPlan_kt_8w2uzf;
  function _init_properties_FlightPlan_kt__qssijr() {
    if (!properties_initialized_FlightPlan_kt_8w2uzf) {
      properties_initialized_FlightPlan_kt_8w2uzf = true;
      lock = 0;
      due = new Int32Array(20);
      gates = new Int32Array(20);
      results = new Int32Array(20);
      // Inline function 'kotlin.doubleArrayOf' call
      pos = new Float64Array([0.0, 0.0]);
      // Inline function 'kotlin.doubleArrayOf' call
      vel = new Float64Array([0.0, 0.0]);
      clock = 0;
      passed = 0;
      total = 0;
      pairs = 0;
      chain = 0;
      high = 0;
      ai = false;
      rng = 7;
      clean = 0;
      snaps = 0;
      previous = 0;
      // Inline function 'kotlin.intArrayOf' call
      movedAt = new Int32Array([0, 0]);
      // Inline function 'kotlin.intArrayOf' call
      changes = new Int32Array([0, 0]);
    }
  }
  //region block: post-declaration
  initMetadataForObject(Unit, 'Unit');
  initMetadataForClass(Exception, 'Exception', Exception.new_kotlin_Exception_f32mds_k$);
  initMetadataForClass(RuntimeException, 'RuntimeException', RuntimeException.new_kotlin_RuntimeException_29f9zq_k$);
  initMetadataForClass(IllegalArgumentException, 'IllegalArgumentException', IllegalArgumentException.new_kotlin_IllegalArgumentException_pv5o3f_k$);
  initMetadataForClass(IndexOutOfBoundsException, 'IndexOutOfBoundsException', IndexOutOfBoundsException.new_kotlin_IndexOutOfBoundsException_cc7xqw_k$);
  initMetadataForCompanion(Companion);
  //endregion
  //region block: init
  Unit_instance = new Unit();
  Companion_instance = new Companion();
  //endregion
  //region block: exports
  function $jsExportAll$(_) {
    _.checkIn = checkIn;
    _.together = together;
    _.start = start;
    _.tick = tick;
    _.position = position;
    _.velocity = velocity;
    _.elapsed = elapsed;
    _.count = count;
    _.points = points;
    _.streak = streak;
    _.longest = longest;
    _.linked = linked;
    _.perfect = perfect;
    _.flashes = flashes;
    _.result = result;
    _.target = target;
    _.timeAt = timeAt;
    _.duration = duration;
    _.size = size;
  }
  $jsExportAll$(_);
  //endregion
  return _;
}(typeof flight === 'undefined' ? {} : flight);
