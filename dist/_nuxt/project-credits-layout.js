import { a as element, b as component } from "./DhhtxXwB.js";
import { P as PortableText } from "./DqrhXEKv.js";

export default {
  name: "ProjectCreditsLayout",
  props: {
    intro: { type: Array, default: () => [] },
    credits: { type: Array, required: true },
  },
  setup(props) {
    return () => {
      const split = props.credits.findIndex(block => block?.startsCreditColumn);
      const left = props.credits.slice(1, split);
      const right = props.credits.slice(split);

      return element("section", { class: "project-sheet", lang: "es" }, [
        props.intro.length ? component(PortableText, { class: "project-sheet__intro", blocks: props.intro }) : null,
        component(PortableText, { class: "project-sheet__heading", blocks: props.credits.slice(0, 1) }),
        element("div", { class: "project-sheet__columns" }, [
          component(PortableText, { blocks: left }),
          component(PortableText, { blocks: right }),
        ]),
      ]);
    };
  },
};
