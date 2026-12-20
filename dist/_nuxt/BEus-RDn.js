import {
  a as element, b as component, e as useHead, n as computed, r as ref,
  f as onMounted, h as onUnmounted, s as normalizeClass,
} from "./DhhtxXwB.js";
import { P as PortableText } from "./DqrhXEKv.js";

const spanishOrder = new Intl.Collator("es");
const year = entry => (entry.date ?? "").slice(0, 4);
const sortedRoles = entry => [...(entry.roles ?? [])].sort(spanishOrder.compare);
const roleText = entry => sortedRoles(entry).join(" · ");

export default {
  name: "PortfolioIndex",
  setup() {
    useHead({ title: "Index", ogTitle: "Sergi Falcó", twitterTitle: "Sergi Falcó" });
    const entries = ref([]);
    const currentEntry = ref(null);
    const sortColumn = ref("year");
    const sortDirection = ref("descending");
    const selectedRole = ref("");
    const filterOpen = ref(false);
    const filterContainer = ref(null);
    const filterTrigger = ref(null);
    const error = ref("");

    const roles = computed(() => [...new Set(entries.value.flatMap(entry => entry.roles ?? []))]
      .sort(spanishOrder.compare));
    const orderedEntries = computed(() => {
      const results = entries.value.filter(entry => !selectedRole.value || entry.roles?.includes(selectedRole.value));
      const sortValue = sortColumn.value === "year" ? year : roleText;
      const direction = sortDirection.value === "ascending" ? 1 : -1;
      return results.sort((left, right) => direction * spanishOrder.compare(sortValue(left), sortValue(right)));
    });

    function dismissOutside(event) {
      if (!filterContainer.value?.contains(event.target)) filterOpen.value = false;
    }

    onMounted(async () => {
      document.addEventListener("pointerdown", dismissOutside);
      document.documentElement.classList.add("index-route");
      document.body.classList.add("index-route");
      try {
        const response = await fetch("/content/index.json");
        if (!response.ok) throw new Error("No se pudo cargar el índice.");
        entries.value = await response.json();
      } catch {
        error.value = "No se pudo cargar el índice.";
      }
    });
    onUnmounted(() => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.documentElement.classList.remove("index-route");
      document.body.classList.remove("index-route");
    });

    function renderRoleFilter() {
      const options = ["", ...roles.value];
      return element("div", { class: "index-table__filters" }, [
        element("div", {
          class: "index-role-filter", ref: filterContainer,
          onKeydown: event => {
            if (event.key !== "Escape" || !filterOpen.value) return;
            event.preventDefault();
            filterOpen.value = false;
            filterTrigger.value.focus();
          },
          onFocusout: event => {
            if (event.relatedTarget && !filterContainer.value.contains(event.relatedTarget)) {
              filterOpen.value = false;
            }
          },
        }, [
          element("button", {
            type: "button", class: "index-role-filter__trigger", ref: filterTrigger,
            "aria-expanded": filterOpen.value, "aria-controls": "index-role-options",
            onClick: () => { filterOpen.value = !filterOpen.value; },
          }, [
            element("span", { class: "index-role-filter__label" }, "Filtrar por cargo"),
            element("span", { class: "index-role-filter__value" }, selectedRole.value || "Todos"),
            element("span", { class: "index-role-filter__arrow", "aria-hidden": "true" }),
          ]),
          element("ul", { id: "index-role-options", class: "index-role-filter__options", hidden: !filterOpen.value },
            options.map(role => element("li", { key: role }, [
              element("button", {
                type: "button", class: "index-role-filter__option", "aria-pressed": selectedRole.value === role,
                onClick: () => {
                  selectedRole.value = role;
                  currentEntry.value = null;
                  filterOpen.value = false;
                  filterTrigger.value.focus();
                },
              }, role || "Todos"),
            ]))),
        ]),
      ]);
    }

    function sortButton(column, label) {
      const active = sortColumn.value === column;
      const arrow = !active ? "↑↓" : sortDirection.value === "ascending" ? "↑" : "↓";
      return element("button", {
        type: "button", class: "index-table__sort",
        "aria-label": "Ordenar por " + label.toLocaleLowerCase("es") + (active ? ", orden " +
          (sortDirection.value === "ascending" ? "ascendente" : "descendente") : ""),
        onClick: () => {
          sortDirection.value = active && sortDirection.value === "ascending" ? "descending" : "ascending";
          sortColumn.value = column;
        },
      }, [label + " ", element("span", { class: "index-table__arrows", "aria-hidden": "true" }, arrow)]);
    }

    function detail(entry) {
      const [heading, ...creditBlocks] = entry.credits ?? [];
      const departments = [];
      for (const block of creditBlocks) {
        const previous = departments.at(-1);
        const followsSectionHeading = previous?.length === 1 && previous[0].style === "h2";
        if (!previous || block.style === "h2" || (block.style === "h3" && !followsSectionHeading)) {
          departments.push([]);
        }
        departments.at(-1).push(block);
      }
      const totalLines = creditBlocks.length + departments.length;
      let leftLines = 0;
      let split = 1;
      let bestDifference = Infinity;
      for (let i = 1; i < departments.length; i++) {
        leftLines += departments[i - 1].length + 1;
        const difference = Math.abs(totalLines - 2 * leftLines);
        if (difference < bestDifference) {
          split = i;
          bestDifference = difference;
        }
      }
      const columns = [departments.slice(0, split), departments.slice(split)];
      return element("div", { class: "index-row__detail" }, [
        entry.status ? element("p", { class: "index-row__status" }, entry.status) : null,
        entry.info?.length ? component(PortableText, { blocks: entry.info }) : null,
        heading ? element("section", { class: "index-row__crew" }, [
          component(PortableText, { class: "index-row__crew-heading", blocks: [heading] }),
          element("div", { class: "index-row__crew-lines" },
            columns.map((column, i) => element("div", { class: "index-row__crew-column", key: i },
              column.map(department => component(PortableText, {
                class: "index-row__crew-department",
                key: department[0]._key,
                blocks: department,
              }))))),
        ]) : null,
        entry.link ? element("a", { class: "index-row__more", href: entry.link,
          target: "_blank", rel: "noopener noreferrer" }, "Más información") : null,
      ]);
    }

    function row(entry) {
      const open = currentEntry.value === entry._id;
      const detailsId = "index-details-" + entry._id;
      return element("div", { class: normalizeClass(["index-row", { "index-row--open": open }]), key: entry._id }, [
        element("button", {
          type: "button", class: "index-row__main", "aria-expanded": open, "aria-controls": detailsId,
          onClick: () => { currentEntry.value = open ? null : entry._id; },
        }, [
          element("span", { class: "index-row__year" }, year(entry)),
          element("span", { class: "index-row__category" }, entry.category),
          element("span", { class: "index-row__title" }, [
            entry.title,
            element("small", { class: "index-row__mobile-meta" }, [entry.category, entry.location].filter(Boolean).join(" · ")),
          ]),
          element("span", { class: "index-row__place" }, entry.location),
          element("span", { class: "index-row__role" }, roleText(entry)),
        ]),
        element("div", { class: "index-row__detail-wrap", id: detailsId, inert: !open }, [detail(entry)]),
      ]);
    }

    return () => element("div", { class: "index-page", lang: "es" }, [
      error.value ? element("p", { class: "index-page__error", role: "alert" }, error.value) : null,
      renderRoleFilter(),
      element("div", { class: normalizeClass(["index-table", { "index-table--has-open": currentEntry.value }]) }, [
        element("div", { class: "index-table__head" }, [
          sortButton("year", "Año"),
          element("span", { class: "index-table__col--category" }, "Categoría"),
          element("span", null, "Título"),
          element("span", { class: "index-table__col--place" }, "Lugar"),
          sortButton("role", "Cargo"),
        ]),
        ...orderedEntries.value.map(row),
      ]),
    ]);
  },
};
