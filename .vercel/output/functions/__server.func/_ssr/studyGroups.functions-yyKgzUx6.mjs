import { o as __toESM } from "../_runtime.mjs";
import { s as require_react } from "../_libs/@ai-sdk/react+[...].mjs";
import { b as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { l as createServerFn } from "./esm-DfWlTJug.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-8cCqfduu.mjs";
import { t as createSsrRpc } from "./createSsrRpc-C9d9D5xq.mjs";
import { ht as stringType, pt as objectType } from "../_libs/@ai-sdk/gateway+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studyGroups.functions-yyKgzUx6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var alertVariants = cva("relative w-full rounded-lg border px-4 py-3 text-sm [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground [&>svg~*]:pl-7", {
	variants: { variant: {
		default: "bg-background text-foreground",
		destructive: "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive"
	} },
	defaultVariants: { variant: "default" }
});
var Alert = import_react.forwardRef(({ className, variant, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	role: "alert",
	className: cn(alertVariants({ variant }), className),
	...props
}));
Alert.displayName = "Alert";
var AlertTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
	ref,
	className: cn("mb-1 font-medium leading-none tracking-tight", className),
	...props
}));
AlertTitle.displayName = "AlertTitle";
var AlertDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	className: cn("text-sm [&_p]:leading-relaxed", className),
	...props
}));
AlertDescription.displayName = "AlertDescription";
var listMyGroups = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("f439bcfe0cd6dd7c895d483ceac74f6a506a0225e13fc067d984837434a10db7"));
var createGroup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	name: stringType().trim().min(2).max(80),
	description: stringType().trim().max(500).optional(),
	goal: stringType().trim().max(200).optional()
}).parse(input)).handler(createSsrRpc("3cd3fdda7e34b7bfd3005e7d9540a7496e70c997503b4d711da772825350fea6"));
var updateGroup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	id: stringType().uuid(),
	name: stringType().trim().min(2).max(80),
	description: stringType().trim().max(500).optional(),
	goal: stringType().trim().max(200).optional()
}).parse(input)).handler(createSsrRpc("a17358cceaa84592f72270060d40b05d7446c4ca696b10b091de0fe514844c71"));
var deleteGroup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(createSsrRpc("c0d3b2100cdd218a9a56ad9988d26cea405e17fd7e0b5a533768bce2e22e353f"));
var joinGroupByCode = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ invite_code: stringType().trim().min(4).max(20) }).parse(input)).handler(createSsrRpc("8ea39c6f890292200a098365931af0de11bde85436de57846310f76c39e8e265"));
var leaveGroup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ group_id: stringType().uuid() }).parse(input)).handler(createSsrRpc("e778c034b6ece8f30464218c338e523c0190e8ef13a8df455291db4c2b3457f2"));
var getGroup = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(createSsrRpc("87acdc3241d8e830340e03482ca3a581226ce7156b95ffcfbbc51a60473abfee"));
var listGroupMessages = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ group_id: stringType().uuid() }).parse(input)).handler(createSsrRpc("f0f032991184bdd79bb7411fb3b6e1f74e336559c4f4a3a560f8efbf19ca8c7d"));
var sendGroupMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	group_id: stringType().uuid(),
	content: stringType().trim().min(1).max(2e3)
}).parse(input)).handler(createSsrRpc("9a6a8620eec20f917d72cb9db1a46ee36cebf88912548c29a898e00772df7fa5"));
var deleteGroupMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	group_id: stringType().uuid(),
	message_id: stringType().uuid()
}).parse(input)).handler(createSsrRpc("b814891c32c6333af35cc714c88faee5d4ec274e53f19ff83f27def5178931fd"));
//#endregion
export { deleteGroup as a, joinGroupByCode as c, listMyGroups as d, sendGroupMessage as f, createGroup as i, leaveGroup as l, AlertDescription as n, deleteGroupMessage as o, updateGroup as p, AlertTitle as r, getGroup as s, Alert as t, listGroupMessages as u };
