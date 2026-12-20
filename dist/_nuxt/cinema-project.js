import { a as element, b as component, f as onMounted, r as ref } from "./DhhtxXwB.js";
import StillsGallery from "./stills-gallery.js";

export default {
  name: "CinemaProject",
  props: ["video", "stills", "title", "playing", "play"],
  setup(props, { slots }) {
    const screen = ref(null);
    onMounted(() => {
      screen.value.prepend(props.video);
      props.video.classList.add("cinema-project__video");
    });
    const stop = event => event.stopPropagation();
    return () => element("section", {
      class: "cinema-project",
      "aria-label": props.title,
      onWheel: stop,
      onTouchstart: stop,
      onTouchmove: stop,
    }, [
      element("div", { class: "cinema-project__stage" }, [
        element("div", { class: "cinema-project__screen", ref: screen }, [
          !props.playing ? element("button", {
            type: "button", class: "cinema-project__play", "aria-label": "Reproducir vídeo",
            onClick: props.play,
          }, "Reproducir") : null,
        ]),
        element("div", { class: "cinema-project__player" }, slots.player?.()),
      ]),
      element("div", { class: "cinema-project__details" }, [
        ...(slots.default?.() ?? []),
        props.stills?.length ? component(StillsGallery, { stills: props.stills }) : null,
      ]),
    ]);
  },
};
