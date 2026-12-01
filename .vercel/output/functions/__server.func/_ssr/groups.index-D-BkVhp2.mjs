import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/groups.index-D-BkVhp2.js
var $$splitComponentImporter = () => import("./groups.index-BSGnUpmr.mjs");
var Route = createFileRoute("/_authenticated/groups/")({
	validateSearch: (search) => ({ code: typeof search.code === "string" && search.code.trim() ? search.code.trim() : void 0 }),
	head: () => ({ meta: [{ title: "Study Groups — Placement AI" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
