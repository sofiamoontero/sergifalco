import { a as element, r as ref } from "./DhhtxXwB.js";

export default {
  name: "StillsGallery",
  props: {
    stills: { type: Array, required: true },
  },
  setup(props) {
    const dialog = ref(null);
    const active = ref(0);

    function open(index) {
      active.value = index;
      dialog.value.showModal();
    }

    function move(step) {
      const total = props.stills.length;
      active.value = (active.value + step + total) % total;
    }

    function handleKey(event) {
      event.stopPropagation();
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }

    function control(label, icon, variant, onClick) {
      return element("button", {
        type: "button", class: "stills-viewer__button stills-viewer__button--" + variant,
        "aria-label": label, onClick,
      }, icon);
    }

    return () => {
      const current = props.stills[active.value] ?? props.stills[0];
      return element("section", { class: "portfolio-project__stills" }, [
        element("div", { class: "stills-gallery__row" }, props.stills.map((still, index) =>
          element("button", {
            key: still.src, type: "button", class: "stills-gallery__capsule", 
            "aria-label": "Ampliar " + still.alt, "aria-haspopup": "dialog",
            onClick: () => open(index),
          }, [element("img", { src: still.src, alt: "", loading: "lazy", decoding: "async" })])
        )),
        element("h3", null, "Stills"),
        element("dialog", {
          ref: dialog, class: "stills-viewer", "aria-label": "Galería de fotogramas",
          onKeydown: handleKey, onWheel: event => event.stopPropagation(),
          onTouchstart: event => event.stopPropagation(), onTouchmove: event => event.stopPropagation(),
        }, [
          element("div", { class: "stills-viewer__image-area", onClick: event => {
            if (event.target === event.currentTarget) dialog.value.close();
          } }, [element("img", { src: current.src, alt: current.alt, loading: "lazy", decoding: "async" })]),
          control("Cerrar galería", "×", "close", () => dialog.value.close()),
          props.stills.length > 1 ? control("Foto anterior", "←", "previous", () => move(-1)) : null,
          props.stills.length > 1 ? control("Foto siguiente", "→", "next", () => move(1)) : null,
          element("p", { class: "stills-viewer__counter", "aria-live": "polite" },
            (active.value + 1) + " / " + props.stills.length),
        ]),
      ]);
    };
  },
};
