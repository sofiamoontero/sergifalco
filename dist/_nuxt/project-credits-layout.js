import { a as element, b as component } from "./DhhtxXwB.js";
import { P as PortableText } from "./DqrhXEKv.js";

function technicalColumn(blocks) {
  const departments = [];
  for (const block of blocks) {
    if (block.style === "h3" || !departments.length) departments.push([]);
    departments.at(-1).push(block);
  }
  return element("div", { class: "project-sheet__technical-column" },
    departments.map(department => component(PortableText, {
      key: department[0]._key,
      class: "project-sheet__department",
      blocks: department,
    })));
}

export default {
  name: "ProjectCreditsLayout",
  props: {
    intro: { type: Array, default: () => [] },
    credits: { type: Array, required: true },
  },
  setup(props) {
    return () => {
      const split = props.credits.findIndex(block => block?.startsCreditColumn);
      const technicalIndex = props.credits.findIndex(block => block?.startsTechnicalCredits);
      const left = props.credits.slice(technicalIndex < 0 ? 1 : technicalIndex + 1, split);
      const right = props.credits.slice(split);

      return element("section", { class: "project-sheet", lang: "es" }, [
        props.intro.length ? component(PortableText, { class: "project-sheet__intro", blocks: props.intro }) : null,
        component(PortableText, { class: "project-sheet__heading", blocks: props.credits.slice(0, 1) }),
        technicalIndex > 0 ? component(PortableText, {
          class: "project-sheet__artistic",
          blocks: props.credits.slice(1, technicalIndex),
        }) : null,
        technicalIndex > 0 ? component(PortableText, {
          class: "project-sheet__technical-heading",
          blocks: props.credits.slice(technicalIndex, technicalIndex + 1),
        }) : null,
        technicalIndex > 0
          ? element("div", { class: "project-sheet__columns project-sheet__columns--technical" }, [
              technicalColumn(left),
              technicalColumn(right),
            ])
          : element("div", { class: "project-sheet__columns" }, [
              component(PortableText, { blocks: left }),
              component(PortableText, { blocks: right }),
            ]),
      ]);
    };
  },
};
