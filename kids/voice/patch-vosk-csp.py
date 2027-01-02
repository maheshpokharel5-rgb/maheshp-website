#!/usr/bin/env python3
"""Make the pinned Vosk Browser 0.0.8 Emscripten bindings CSP-compatible.

Replace the three generated dynamic-JavaScript binding factories with
ordinary JavaScript closures. WASM, acoustic model, recognition algorithms,
audio handling and storage are unchanged. Strict original CSP remains.
"""
import base64
import hashlib
import pathlib
import re
import sys

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "kids/voice")
src = root / "vosk.js"
original = src.read_bytes()
expected = "29504515526e974f4cb053cf08811c4de5fb2a74007c0a5a957db50eaa8d5d0c"
if hashlib.sha256(original).hexdigest() != expected:
    raise RuntimeError("Unexpected Vosk bundle; review before patching")
match = re.search(rb"createBase64WorkerFactory\('([A-Za-z0-9+/=]+)'", original)
if not match:
    raise RuntimeError("Worker bundle absent")
worker = base64.b64decode(match.group(1)).decode("utf-8")

def replace_function(start, end, replacement, required):
    global worker
    a = worker.index(start)
    b = worker.index(end, a)
    old = worker[a:b]
    if required not in old or worker.count(start) != 1:
        raise RuntimeError("Unexpected binding factory")
    worker = worker[:a] + replacement + worker[b:]

replace_function(
    "function createNamedFunction(name,body)",
    "var emval_free_list=",
    """function createNamedFunction(name,body){
      name=makeLegalFunctionName(name);
      var fn=function(){ "use strict"; return body.apply(this,arguments); };
      Object.defineProperty(fn,"name",{value:name,configurable:true});
      return fn;
    }""",
    "new Function"
)

replace_function(
    "function craftInvokerFunction(humanName,argTypes,classType,cppInvokerFunc,cppTargetFunc)",
    "function heap32VectorToArray",
    """function craftInvokerFunction(humanName,argTypes,classType,cppInvokerFunc,cppTargetFunc){
      var argCount=argTypes.length;
      if(argCount<2)throwBindingError("argTypes array size mismatch!");
      var isClassMethodFunc=argTypes[1]!==null&&classType!==null;
      var needsDestructorStack=false;
      for(var i=1;i<argCount;++i){
        if(argTypes[i]!==null&&argTypes[i].destructorFunction===undefined){
          needsDestructorStack=true;break;
        }
      }
      var returns=argTypes[0].name!=="void";
      var invoke=function(){
        if(arguments.length!==argCount-2){
          throwBindingError("function "+humanName+" called with "+arguments.length+" arguments, expected "+(argCount-2)+" args!");
        }
        var destructors=needsDestructorStack?[]:null;
        var wired=[], invokerArgs=[cppTargetFunc];
        if(isClassMethodFunc){
          wired[1]=argTypes[1].toWireType(destructors,this);
          invokerArgs.push(wired[1]);
        }
        for(var i=0;i<argCount-2;++i){
          wired[i+2]=argTypes[i+2].toWireType(destructors,arguments[i]);
          invokerArgs.push(wired[i+2]);
        }
        var rv=cppInvokerFunc.apply(null,invokerArgs);
        if(needsDestructorStack){runDestructors(destructors);}
        else {
          for(var j=isClassMethodFunc?1:2;j<argCount;++j){
            if(argTypes[j].destructorFunction!==null){
              argTypes[j].destructorFunction(wired[j]);
            }
          }
        }
        if(returns)return argTypes[0].fromWireType(rv);
      };
      Object.defineProperty(invoke,"name",{value:makeLegalFunctionName(humanName),configurable:true});
      return invoke;
    }""",
    "new_(Function"
)

replace_function(
    "function __emval_get_method_caller(argCount,argTypes)",
    "function __emval_incref",
    """function __emval_get_method_caller(argCount,argTypes){
      var types=__emval_lookupTypes(argCount,argTypes);
      var retType=types[0];
      var caller=function(handle,name,destructors,args){
        var values=[],offset=0;
        for(var i=0;i<argCount-1;++i){
          values.push(types[i+1].readValueFromPointer(args+offset));
          offset+=types[i+1].argPackAdvance;
        }
        var rv=handle[name].apply(handle,values);
        for(var i=0;i<argCount-1;++i){
          if(types[i+1].deleteObject)types[i+1].deleteObject(values[i]);
        }
        if(!retType.isVoid)return retType.toWireType(destructors,rv);
      };
      return __emval_addMethodCaller(caller);
    }""",
    "new_(Function"
)

if "new Function" in worker or "new_(Function" in worker or re.search(r"\beval\s*\(",worker):
    raise RuntimeError("Dynamic execution factory remains")
patched = original[:match.start(1)] + base64.b64encode(worker.encode("utf-8")) + original[match.end(1):]
out = root / "vosk-csp.js"
out.write_bytes(patched)
sha = hashlib.sha256(patched).digest()
(root / "vosk-csp-integrity.txt").write_text("sha256-"+base64.b64encode(sha).decode()+"\n")
print("Patched Vosk bundle (no dynamic evaluation):",sha.hex())
