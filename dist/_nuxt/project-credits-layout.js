import { a as element, b as component } from "./DhhtxXwB.js";
import { P as PortableText } from "./DqrhXEKv.js";

function balancedColumn(blocks) {
  const departments = [];
  for (const block of blocks) {
    const previous = departments.at(-1);
    const followsSectionHeading = previous?.length === 1 && previous[0].style === "h2";
    if (!previous || block.style === "h2" || (block.style === "h3" && !followsSectionHeading)) {
      departments.push([]);
    }
    departments.at(-1).push(block);
  }
  return element("div", { class: "project-sheet__balanced-column" },
    departments.map(department => component(PortableText, {
      key: department[0]._key,
      class: department[0].startsTechnicalCredits
        ? "project-sheet__department project-sheet__department--technical"
        : "project-sheet__department",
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
      const balanced = props.credits.some(block => block.startsTechnicalCredits);
      const left = props.credits.slice(1, split);
      const right = props.credits.slice(split);

      return element("section", { class: "project-sheet", lang: "es" }, [
        props.intro.length ? component(PortableText, { class: "project-sheet__intro", blocks: props.intro }) : null,
        component(PortableText, { class: "project-sheet__heading", blocks: props.credits.slice(0, 1) }),
        balanced
          ? element("div", { class: "project-sheet__columns project-sheet__columns--balanced" }, [
              balancedColumn(left),
              balancedColumn(right),
            ])
          : element("div", { class: "project-sheet__columns" }, [
              component(PortableText, { blocks: left }),
              component(PortableText, { blocks: right }),
            ]),
      ]);
    };
  },
};
