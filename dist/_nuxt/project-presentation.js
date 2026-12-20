import StillsGallery from "./stills-gallery.js";
import { a as element, b as component } from "./DhhtxXwB.js";
import { P as PortableText } from "./DqrhXEKv.js";
import ProjectCreditsLayout from "./project-credits-layout.js";

export default {
  name: "ProjectPresentation",
  props: ["title", "category", "date", "presentation", "blocks", "credits"],
  setup(props) {
    return () => {
      const { genre, duration, status, stills, artwork, layout } = props.presentation;
      const intro = props.blocks.filter(block => block._type === "block");
      const splitCredits = props.credits.some(block => block.startsCreditColumn);
      const metadata = [props.category, genre, duration].filter(Boolean);

      const posterBesideIntro = layout === "poster-aside" && Boolean(artwork);
      const artworkFigure = artwork ? element("figure", { class: "portfolio-project__artwork" }, [
        element("img", { src: artwork.src, alt: artwork.alt, decoding: "async" }),
        element("figcaption", null, artwork.label),
      ]) : null;
      const header = element("header", { class: "portfolio-project__header" }, [
        element("div", { class: "portfolio-project__title-row" }, [
          element("h2", { class: "portfolio-project__title" }, props.title),
          props.date ? element("span", { class: "portfolio-project__year" }, props.date) : null,
        ]),
        element("ul", { class: "portfolio-project__metadata", "aria-label": "Datos del proyecto" },
          metadata.map((value, index) => element("li", { key: value }, [
            index > 0 ? element("span", { "aria-hidden": "true", class: "portfolio-project__metadata-separator" }, "·") : null,
            value,
          ]))),
      ]);
      const statusText = status ? element("p", { class: "portfolio-project__status" }, status) : null;
      const introText = intro.length ? component(PortableText, { class: "portfolio-project__intro", blocks: intro }) : null;

      return element("article", { class: "portfolio-project", lang: "es" }, [
        ...(posterBesideIntro ? [
          ...(introText ? [header, statusText] : []),
          element("div", { class: "portfolio-project__poster-layout" }, [
            element("div", { class: "portfolio-project__poster-copy" },
              introText ? [introText] : [header, statusText]),
            artworkFigure,
          ]),
        ] : [artworkFigure, header, statusText]),
        splitCredits ? component(ProjectCreditsLayout, { intro: posterBesideIntro ? [] : intro, credits: props.credits }) : [
          posterBesideIntro ? null : introText,
          props.credits.length ? component(PortableText, { class: "portfolio-project__crew", blocks: props.credits }) : null,
        ],
        stills?.length ? component(StillsGallery, { stills }) : null,
      ]);
    };
  },
};
