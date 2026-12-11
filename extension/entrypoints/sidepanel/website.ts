import { SITE_ORIGIN } from "@/lib/config";
import { el } from "@/lib/dom";
import { icon, type IconName } from "@/lib/icons";
import { siteUrl } from "@/lib/tools";
import { note, type Context, type View } from "./shared";

/** Explains the website builder. Building itself happens on the website, which has the full editor. */
export function websiteView({ t, lang }: Context): View {
  const link = (label: string, path: string, cls: string, name: IconName) =>
    el("a", { class: cls, href: siteUrl(SITE_ORIGIN, lang, path, "panel"), target: "_blank", rel: "noopener" }, label, icon(name, 17));

  // A small drawing of a web page, made of CSS shapes.
  const mock = el(
    "div",
    { class: "mock card", ariaHidden: "true" },
    el("div", { class: "mock-bar" }, el("i", {}), el("i", {}), el("i", {}), el("span", {}, "name.smartfiletools.app")),
    el("div", { class: "mock-page" }, el("b", {}), el("s", {}), el("u", {}), el("div", { class: "mock-cards" }, el("em", {}), el("em", {}), el("em", {}))),
  );

  const root = el(
    "section",
    { class: "view" },
    mock,
    el("div", { class: "section" }, el("h1", {}, t("siteTitle")), el("p", { class: "muted" }, t("siteIntro"))),
    link(t("siteBuild"), "/workspace", "btn primary big", "arrow-right"),
    el("ol", { class: "steps" }, ...["siteStep1", "siteStep2", "siteStep3", "siteStep4"].map((key) => el("li", {}, el("span", {}, t(key))))),
    note(t("siteFacts")),
    link(t("siteMine"), "/dashboard/websites", "btn big", "external"),
  );
  return { root };
}
