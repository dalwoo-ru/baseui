import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button, IconButton } from "../../../src/components/Button.js";
import { Badge } from "../../../src/components/Badge.js";
import { Card } from "../../../src/components/Card.js";
import { Status } from "../../../src/components/Status.js";
import { Stack } from "../../../src/components/Layout.js";
import { Icon } from "../../../src/components/Icon.js";
import { Dots, ShareBar } from "../components/meters.js";
import { go, href } from "./util.js";
import { useStore } from "./store.js";
import { days, num, VALUE_LABELS } from "./core.js";
const ROWS = [
  { key: "perDay", label: "\u041F\u043E\u043B\u044C\u0437\u0430 \u0432 \u0434\u0435\u043D\u044C", best: "max", hint: "\u041E\u0436\u0438\u0434\u0430\u0435\u043C\u0430\u044F \u043F\u043E\u043B\u044C\u0437\u0430, \u0434\u0435\u043B\u0451\u043D\u043D\u0430\u044F \u043D\u0430 \u0434\u043D\u0438", show: (h, s) => /* @__PURE__ */ jsx("b", { className: "vd-num", children: num(s.perDay, 1) }), of: (h, s) => s.perDay },
  { key: "benefit", label: "\u041E\u0436\u0438\u0434\u0430\u0435\u043C\u0430\u044F \u043F\u043E\u043B\u044C\u0437\u0430", best: "max", hint: "\u0418\u0437 100: \u0441\u043F\u0440\u043E\u0441 \u0438 \u0446\u0435\u043D\u043D\u043E\u0441\u0442\u044C, \u0443\u043C\u043D\u043E\u0436\u0435\u043D\u043D\u044B\u0435 \u043D\u0430 \u0443\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C", show: (h, s) => /* @__PURE__ */ jsx("b", { children: num(s.benefit, 1) }), of: (h, s) => s.benefit },
  { key: "requests", label: "\u0417\u0430\u043F\u0440\u043E\u0441\u044B \u0437\u0430 \u043C\u0435\u0441\u044F\u0446", best: "max", fact: true, show: (h, s, max) => /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("b", { children: h.requests }),
    /* @__PURE__ */ jsx(ShareBar, { share: h.requests / max.requests * 100 })
  ] }), of: (h) => h.requests },
  { key: "days", label: "\u041E\u0446\u0435\u043D\u043A\u0430 \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u043A\u0438", best: "min", fact: true, show: (h) => /* @__PURE__ */ jsx("b", { children: days(h.days) }), of: (h) => h.days },
  { key: "value", label: "\u0426\u0435\u043D\u043D\u043E\u0441\u0442\u044C", best: "max", show: (h) => /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Dots, { value: h.value, label: `\u0426\u0435\u043D\u043D\u043E\u0441\u0442\u044C ${h.value} \u0438\u0437 5` }),
    /* @__PURE__ */ jsx("span", { className: "vd-sub", children: VALUE_LABELS[h.value] })
  ] }), of: (h) => h.value },
  { key: "confidence", label: "\u0423\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u044C", best: "max", show: (h) => /* @__PURE__ */ jsxs("b", { children: [
    Math.round(h.confidence),
    "%"
  ] }), of: (h) => h.confidence }
];
function Compare() {
  const store = useStore();
  const hyps = store.compare.map((id) => store.byId(id)).filter(Boolean);
  if (hyps.length < 2) {
    const top = store.order("perDay").slice(0, 3).map((h) => h.id);
    return /* @__PURE__ */ jsxs("div", { className: "vd-wrap vd-page", children: [
      /* @__PURE__ */ jsx(Status, { status: "neutral", icon: /* @__PURE__ */ jsx(Icon, { name: "Columns01", size: 28 }), title: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0433\u0438\u043F\u043E\u0442\u0435\u0437\u044B \u0434\u043B\u044F \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F", description: "\u041E\u0442\u043C\u0435\u0442\u044C\u0442\u0435 \xAB\u0421\u0440\u0430\u0432\u043D\u0438\u0442\u044C\xBB \u0443 \u0434\u0432\u0443\u0445-\u0447\u0435\u0442\u044B\u0440\u0451\u0445 \u0433\u0438\u043F\u043E\u0442\u0435\u0437 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435, \u0438 \u043E\u043D\u0438 \u0432\u0441\u0442\u0430\u043D\u0443\u0442 \u0440\u044F\u0434\u043E\u043C: \u0441\u0440\u043E\u043A, \u043F\u043E\u043B\u044C\u0437\u0430 \u0438 \u0434\u043E\u043F\u0443\u0449\u0435\u043D\u0438\u044F \u0432 \u043E\u0434\u043D\u043E\u0439 \u0442\u0430\u0431\u043B\u0438\u0446\u0435", actionLabel: "\u0421\u0440\u0430\u0432\u043D\u0438\u0442\u044C \u0442\u0440\u0438 \u043B\u0443\u0447\u0448\u0438\u0445", onAction: () => store.setCompare(top) }),
      /* @__PURE__ */ jsx("p", { className: "vd-center", children: /* @__PURE__ */ jsx("a", { className: "vd-link", href: href("/"), children: "\u041A \u0441\u043F\u0438\u0441\u043A\u0443 \u0433\u0438\u043F\u043E\u0442\u0435\u0437" }) })
    ] });
  }
  const max = { requests: Math.max(...hyps.map((h) => h.requests)) };
  const winners = {};
  for (const row of ROWS) {
    const values = hyps.map((h) => row.of(h, store.scores[h.id]));
    const target = row.best === "max" ? Math.max(...values) : Math.min(...values);
    winners[row.key] = values.every((v) => v === target) ? [] : hyps.filter((h, i) => values[i] === target).map((h) => h.id);
  }
  const bestPerDay = hyps.find((h) => winners.perDay.includes(h.id)) || hyps[0];
  const bestBenefit = hyps.find((h) => winners.benefit.includes(h.id)) || hyps[0];
  const overflow = hyps.filter((h) => h.days > store.capacity);
  const together = hyps.reduce((n, h) => n + h.days, 0);
  const cols = hyps.length;
  return /* @__PURE__ */ jsxs("div", { className: "vd-wrap vd-page", children: [
    /* @__PURE__ */ jsxs("header", { className: "vd-head", children: [
      /* @__PURE__ */ jsxs(Stack, { relation: "tight", children: [
        /* @__PURE__ */ jsx("span", { className: "vd-eyebrow", children: "\u0421\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0435" }),
        /* @__PURE__ */ jsx("h1", { className: "vd-h2", children: hyps.map((h) => h.name).join(" \xB7 ") })
      ] }),
      /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "sm", label: "\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C", onClick: () => store.setCompare([]) })
    ] }),
    /* @__PURE__ */ jsx(Card, { variant: "surface", padding: 5, "data-test-id": "verdict-line", children: /* @__PURE__ */ jsxs("p", { className: "vd-verdict", children: [
      bestPerDay === bestBenefit ? /* @__PURE__ */ jsxs(Fragment, { children: [
        "\u041B\u0443\u0447\u0448\u0438\u0439 \u043F\u043E \u043F\u043E\u043B\u044C\u0437\u0435 \u0438 \u043F\u043E \u0441\u043A\u043E\u0440\u043E\u0441\u0442\u0438 \u043E\u043A\u0443\u043F\u0430\u0435\u043C\u043E\u0441\u0442\u0438 \u2014 ",
        /* @__PURE__ */ jsx("b", { children: bestPerDay.name }),
        "."
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        "\u0411\u044B\u0441\u0442\u0440\u0435\u0435 \u0432\u0441\u0435\u0433\u043E \u043E\u043A\u0443\u043F\u0430\u0435\u0442\u0441\u044F ",
        /* @__PURE__ */ jsx("b", { children: bestPerDay.name }),
        " (",
        num(store.scores[bestPerDay.id].perDay, 1),
        " \u0432 \u0434\u0435\u043D\u044C), \u0430 \u0431\u043E\u043B\u044C\u0448\u0435 \u0432\u0441\u0435\u0433\u043E \u043F\u043E\u043B\u044C\u0437\u044B \u0434\u0430\u0451\u0442 ",
        /* @__PURE__ */ jsx("b", { children: bestBenefit.name }),
        " (",
        num(store.scores[bestBenefit.id].benefit),
        ")."
      ] }),
      " ",
      "\u0412\u043C\u0435\u0441\u0442\u0435 \u043E\u043D\u0438 \u0442\u0440\u0435\u0431\u0443\u044E\u0442 ",
      days(together),
      together > store.capacity ? `, \u044D\u0442\u043E \u0431\u043E\u043B\u044C\u0448\u0435 \u0440\u0435\u0441\u0443\u0440\u0441\u0430 (${days(store.capacity)}): \u043F\u0440\u0438\u0434\u0451\u0442\u0441\u044F \u0432\u044B\u0431\u0438\u0440\u0430\u0442\u044C` : `, \u044D\u0442\u043E \u0443\u043A\u043B\u0430\u0434\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0432 \u0440\u0435\u0441\u0443\u0440\u0441 (${days(store.capacity)})`,
      overflow.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
        " ",
        overflow.map((h) => h.name).join(", "),
        " \u043D\u0435 \u043F\u043E\u043C\u0435\u0449\u0430\u0435\u0442\u0441\u044F \u0432 \u043D\u0435\u0434\u0435\u043B\u044E \u0434\u0430\u0436\u0435 \u0432 \u043E\u0434\u0438\u043D\u043E\u0447\u043A\u0443."
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "vd-table", style: { "--cols": cols }, role: "table", "aria-label": "\u0421\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u0435 \u0433\u0438\u043F\u043E\u0442\u0435\u0437", "data-test-id": "compare-table", children: [
      /* @__PURE__ */ jsxs("div", { className: "vd-trow vd-trow--head", role: "row", children: [
        /* @__PURE__ */ jsx("span", { role: "columnheader", className: "vd-tlabel" }),
        hyps.map((h) => /* @__PURE__ */ jsxs("span", { role: "columnheader", className: "vd-thead", children: [
          /* @__PURE__ */ jsx("a", { href: href(`/h/${h.id}`), className: "vd-row__name", children: h.name }),
          /* @__PURE__ */ jsx(Badge, { size: "sm", variant: "secondary", label: h.kind }),
          /* @__PURE__ */ jsx(IconButton, { variant: "ghost", size: "sm", label: `\u0423\u0431\u0440\u0430\u0442\u044C ${h.name} \u0438\u0437 \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F`, icon: /* @__PURE__ */ jsx(Icon, { name: "XClose", size: 16 }), onClick: () => store.toggleCompare(h.id) })
        ] }, h.id))
      ] }),
      ROWS.map((row) => /* @__PURE__ */ jsxs("div", { className: "vd-trow", role: "row", "data-key": row.key, children: [
        /* @__PURE__ */ jsxs("span", { role: "rowheader", className: "vd-tlabel", children: [
          row.label,
          !row.fact && row.key !== "perDay" && row.key !== "benefit" && /* @__PURE__ */ jsx("i", { className: "vd-assume", children: "\u0434\u043E\u043F\u0443\u0449\u0435\u043D\u0438\u0435" })
        ] }),
        hyps.map((h) => {
          const s = store.scores[h.id];
          const win = winners[row.key].includes(h.id);
          return /* @__PURE__ */ jsxs("span", { role: "cell", className: "vd-tcell", "data-win": win || void 0, children: [
            row.show(h, s, max),
            win && /* @__PURE__ */ jsx(Badge, { size: "sm", variant: "accent-light", label: "\u043B\u0443\u0447\u0448\u0435" })
          ] }, h.id);
        })
      ] }, row.key)),
      /* @__PURE__ */ jsxs("div", { className: "vd-trow", role: "row", children: [
        /* @__PURE__ */ jsx("span", { role: "rowheader", className: "vd-tlabel", children: "\u0412 \u0440\u0435\u0441\u0443\u0440\u0441 \u043D\u0430 \u043D\u0435\u0434\u0435\u043B\u044E" }),
        hyps.map((h) => /* @__PURE__ */ jsx("span", { role: "cell", className: "vd-tcell", children: h.days <= store.capacity ? /* @__PURE__ */ jsx(Badge, { size: "sm", variant: "success-light", label: "\u041F\u043E\u043C\u0435\u0449\u0430\u0435\u0442\u0441\u044F" }) : /* @__PURE__ */ jsx(Badge, { size: "sm", variant: "warning-light", label: "\u041D\u0435 \u043F\u043E\u043C\u0435\u0449\u0430\u0435\u0442\u0441\u044F" }) }, h.id))
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "vd-trow vd-trow--act", role: "row", children: [
        /* @__PURE__ */ jsx("span", { role: "rowheader", className: "vd-tlabel" }),
        hyps.map((h) => {
          const inPlan = store.plan.includes(h.id);
          return /* @__PURE__ */ jsx("span", { role: "cell", className: "vd-tcell", children: /* @__PURE__ */ jsx(Button, { variant: "secondary", size: "md", label: inPlan ? "\u0423\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u043F\u043B\u0430\u043D\u0430" : "\u0412 \u043F\u043B\u0430\u043D", icon: /* @__PURE__ */ jsx(Icon, { name: inPlan ? "Minus" : "Plus", size: 20 }), onClick: () => store.togglePlan(h.id), "data-test-id": `compare-plan-${h.id}` }) }, h.id);
        })
      ] })
    ] }),
    store.plan.length > 0 && /* @__PURE__ */ jsx("div", { className: "vd-center", children: /* @__PURE__ */ jsx(Button, { variant: "primary", size: "lg", label: "\u0417\u0430\u0444\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0440\u0435\u0448\u0435\u043D\u0438\u0435", endContent: /* @__PURE__ */ jsx(Icon, { name: "ArrowRight", size: 20 }), onClick: () => go("/decide") }) })
  ] });
}
export {
  Compare
};
