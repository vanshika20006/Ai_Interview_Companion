import { o as __toESM } from "../_runtime.mjs";
import { s as require_react } from "../_libs/@ai-sdk/react+[...].mjs";
import { b as require_jsx_runtime } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { l as createServerFn } from "./esm-DfWlTJug.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-8cCqfduu.mjs";
import { t as createSsrRpc } from "./createSsrRpc-CjUsEXg5.mjs";
import { dt as enumType, ht as stringType, lt as arrayType, pt as objectType, ut as booleanType } from "../_libs/@ai-sdk/gateway+[...].mjs";
import { n as buttonVariants } from "./button-BkEeRci-.mjs";
import { a as Overlay2, c as Title2, i as Description2, n as Cancel, o as Portal2, r as Content2, s as Root2, t as Action } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as ROOMS, o as VERDICTS, r as POST_TYPES, t as DIFFICULTIES } from "./community-meta-WPD0ur7w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/community.functions-rnfKjCKL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AlertDialog = Root2;
var AlertDialogPortal = Portal2;
var AlertDialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Overlay2, {
	className: cn("fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
AlertDialogOverlay.displayName = Overlay2.displayName;
var AlertDialogContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg", className),
	...props
})] }));
AlertDialogContent.displayName = Content2.displayName;
var AlertDialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
AlertDialogHeader.displayName = "AlertDialogHeader";
var AlertDialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
AlertDialogFooter.displayName = "AlertDialogFooter";
var AlertDialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Title2, {
	ref,
	className: cn("text-lg font-semibold", className),
	...props
}));
AlertDialogTitle.displayName = Title2.displayName;
var AlertDialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Description2, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
AlertDialogDescription.displayName = Description2.displayName;
var AlertDialogAction = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
	ref,
	className: cn(buttonVariants(), className),
	...props
}));
AlertDialogAction.displayName = Action.displayName;
var AlertDialogCancel = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cancel, {
	ref,
	className: cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className),
	...props
}));
AlertDialogCancel.displayName = Cancel.displayName;
var PostMetaSchema = objectType({
	postType: enumType(POST_TYPES).optional(),
	company: stringType().max(60).optional(),
	role: stringType().max(80).optional(),
	difficulty: enumType(DIFFICULTIES).optional(),
	verdict: enumType(VERDICTS).optional(),
	tags: arrayType(stringType().max(32)).max(6).optional(),
	acceptedCommentId: stringType().uuid().optional()
}).optional();
var listPosts = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	room: stringType().optional(),
	search: stringType().optional(),
	sort: enumType([
		"latest",
		"top",
		"discussed",
		"unanswered"
	]).optional(),
	filter: enumType([
		"all",
		"saved",
		"mine"
	]).optional(),
	tag: stringType().optional()
}).parse(input ?? {})).handler(createSsrRpc("94e899766a0c721d1b8724465f14dd02daf9582ba9fd2807659763bd59bbc446"));
var getPost = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(createSsrRpc("3dd27fa7fc60e8552afa360b16b366e8bc4fa9a37819fdad602b9d123b745c88"));
var createPost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	room: enumType(ROOMS),
	title: stringType().trim().min(3).max(200),
	body: stringType().trim().min(5).max(8e3),
	meta: PostMetaSchema
}).parse(input)).handler(createSsrRpc("ac184656e59f24eca82ff88ae9a59c2b81bf4604b4cb9f0c0ce779dec4364845"));
var updatePost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	id: stringType().uuid(),
	room: enumType(ROOMS),
	title: stringType().trim().min(3).max(200),
	body: stringType().trim().min(5).max(8e3),
	meta: PostMetaSchema
}).parse(input)).handler(createSsrRpc("02c79b45ae856892cd9ec3fec5a8a3dfa8b1f6eca1a77c8028dff8d0355fbd5c"));
var deletePost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(createSsrRpc("33a840fe54417485442a3a931edf6f46cd8738b8628b0a002f2cd4458feb13a5"));
var toggleAcceptedComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	post_id: stringType().uuid(),
	comment_id: stringType().uuid()
}).parse(input)).handler(createSsrRpc("9dda988e0afcfe99def8830bf59649133c30d2ec6434509fba2b1946210630fa"));
var addComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	post_id: stringType().uuid(),
	body: stringType().trim().min(1).max(4e3)
}).parse(input)).handler(createSsrRpc("4432f076204f77c063c07fcf1cf87adfb73c5010426695f7f5e7d212edbace24"));
var updateComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	id: stringType().uuid(),
	body: stringType().trim().min(1).max(4e3)
}).parse(input)).handler(createSsrRpc("8eb97d653047258a81048bdb5b26227505bed0022e8c307d80076d6ae08ca18f"));
var deleteComment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ id: stringType().uuid() }).parse(input)).handler(createSsrRpc("5dfb6f1137f4c790c76a182eab0135e5fe53ec7ac05b09c999d6614bb1dd330f"));
var toggleLike = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	post_id: stringType().uuid(),
	liked: booleanType()
}).parse(input)).handler(createSsrRpc("504d31aec5fccb900c5e50d7e77f296d6e2f30914f697a9a5b4c6c016722211d"));
var toggleSavePost = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({
	post_id: stringType().uuid(),
	saved: booleanType()
}).parse(input)).handler(createSsrRpc("1a3414d687c3912b75e3fcad8d90e1dfb27432ce41fbb212c82b760eee6c7563"));
var generateAiPostInsight = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => objectType({ post_id: stringType().uuid() }).parse(input)).handler(createSsrRpc("173c137584f67651a7da8c90defde6865ea91bd34ca92980616559d85f9db1d5"));
//#endregion
export { toggleLike as _, AlertDialogDescription as a, updatePost as b, AlertDialogTitle as c, deleteComment as d, deletePost as f, toggleAcceptedComment as g, listPosts as h, AlertDialogContent as i, addComment as l, getPost as m, AlertDialogAction as n, AlertDialogFooter as o, generateAiPostInsight as p, AlertDialogCancel as r, AlertDialogHeader as s, AlertDialog as t, createPost as u, toggleSavePost as v, updateComment as y };
