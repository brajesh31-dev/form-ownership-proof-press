# Form Ownership Proof Press

![Original native form routing illustration](site/art/cover.svg)

Original fictional editorial archive and actual native form-owner association lab. [Visit the site](https://brajesh31-dev.github.io/form-ownership-proof-press/) after verified hosted deployment. Compare two local forms, one external native select routed by its actual form attribute, document-order FormData, duplicate names and required-control ownership. No real submissions, accounts, files, orders, records or private information.

## Contents

- [The two forms](#the-two-forms)
- [Native owner and document order](#native-owner-and-document-order)
- [FormData versus validation](#formdata-versus-validation)
- [Reversible routing snapshots](#reversible-routing-snapshots)
- [Run and verify](#run-and-verify)
- [Accessibility, privacy and provenance](#accessibility-privacy-and-provenance)

## The two forms

Four canonical pages provide original editorial cover, three illustrated routing proofs, actual interactive bench, and method notes. Custom404 is separate from sitemap. Five original SVGs and warm paper, dark navy, teal and brass routing identity illustrate association, ordered entry and validation distinctions.

| Document position | Control | Name/value domain |
|---|---|---|
| A1 | Ink, required native select | ink = blank / navy / ochre |
| A2 | Alpha checkbox | mark = alpha if checked |
| External | Required native mark select | mark = blank / ring / cross |
| B1 | Stock, required native select | stock = blank / paper / cloth |
| B2 | Beta checkbox | mark = beta if checked |

The external select physically lives between Form A and Form B, outside both forms; it does not move in the DOM. A separate native select changes its actual owner to A, B or none by setting/removing the form attribute. A checkbox independently disables external control. It retains its native selected value when disabled. Initial A owner, Navy, Paper, Ring, external enabled, Alpha checked and Beta unchecked. All values are hard-coded fictional choices.

## Native owner and document order

Each actual native form has its own .elements collection. The app reads the external select's actual .form property and both forms' .elements order, then reads real local FormData instances. No entries are sent anywhere.

For A ownership, element order A: ink, alpha, external; B: stock, beta. A initial FormData is ink=navy, mark=alpha, mark=ring; B stock=paper. The repeated mark name is deliberate and both values are preserved rather than collapsed into an object.

For B ownership, A elements ink, alpha; B external, stock, beta. If Beta checked then B FormData is mark=ring, stock=paper, mark=beta. The external entry precedes B's descendants in document order even though it belongs to B. Removing form association makes actual external.form null; both forms exclude external. Disabling a still-owned external control preserves form.elements membership and selected value, but excludes its FormData entry.

## FormData versus validation

A blank required external value is a legitimate draft state. FormData still contains mark=(blank) when enabled and owned; constructing the entry list does not validate the form. Actual form.checkValidity checks contained and associated controls: blank required external invalidates A or B according to its owner, unless disabled. If no owner, blank external itself is invalid when checked directly but neither A nor B validation is affected. Blank Ink/Stock independently invalidate their own forms. Checkboxes are optional and unchecked values excluded.

The separate finite model computes expected associations, exact ordered entries, and validity. Apply verifies every native observation matches expectation and both forms are valid. A rejected draft (invalid or mismatch) leaves applied state unchanged, even if the actual local entry list includes blank values. The interface does not perform native form submission or claim server security.

## Reversible routing snapshots

```mermaid
flowchart TD
  Start[Initial applied routing] --> Edit[Native owner control or field edit]
  Edit --> Observe[Actual .form, elements, FormData, checkValidity]
  Observe --> Draft[Independent model and draft SVG]
  Draft --> Check{Apply exact valid snapshot?}
  Check -->|Invalid or mismatch| Draft
  Check -->|Valid changed| Save[Record previous full applied state]
  Check -->|Valid unchanged| Draft
  Save --> Applied[Render applied route and receipt]
  Applied --> Edit
  Applied --> Undo[Restore prior complete state]
  Applied --> Reset[Initial owner values flags history cleared]
```

A snapshot contains owner, ink, stock, mark, disabled, alpha and beta. Changed Apply stores the prior snapshot. Undo restores all fields, association and disabled state; Reset restores initial. Native draft and applied proofs are separate SVGs. The external box at (118,96) routes from (150,96) to A endpoint (51,62) or B endpoint (249,62). An owned disabled route is dashed; unowned has no route. Literal owner and validity receipts accompany artwork. No state persistence.

No submit button exists inside either form; native submit handlers prevent default as defense in depth. A Content Security Policy on all pages sets form-action none and connect-src none, default/script/style/image self, base-uri none and object-src none. This is a local UI exercise with no submission endpoint or external runtime.

## Run and verify

Current Node, no runtime dependencies. Serve site/ over local HTTP for modules and use the live homepage link.

```sh
npm test
```

Independent document-position oracle enumerates every 648 owner/ink/stock/mark/disabled/alpha/beta state. It groups explicit ordered control descriptors by owner, filters eligible values, and independently calculates required validity. 256 states have both forms valid. All 256 valid prior states ×648 drafts yields165,888 Apply comparisons, with65,280 changed accepted; wrong ordered entries or owner reject. This is a fully finite synthetic state space, not a claim about all native controls.

Pinned Pages workflow runs actual Node tests and a pinned Playwright fixture against existing Chromium. Eight journeys cross viewport1280/768/390/320 and both motion preferences. They follow native homepage link, confirm actual physical document position, form attribute and .form, .elements ordering, duplicate-name FormData, native validity, disabled owned and blank unowned cases, keyboard owner/checkbox and touch operations, exact routing SVG path/dash/no route, rejected Apply and prior snapshot Undo/Reset, no-op, CSP, all routes/custom404, strict width and local GET-only/no browser page errors. Actual hosted results must be recorded only after execution. CodeQL covers JS/TS and Actions with full JS extraction enabled.

## Accessibility, privacy and provenance

Native controls with visible labels and required hints retain browser keyboard behavior. The separate owner control changes actual association without moving focus or field order. Actual text receipts name owner, form element order, FormData order and validation. Text and paths distinguish disabled/unowned; status announces result. Visible focus and responsive layout support narrow widths. No private data or free-text personal fields, real account, form submission, tracking, network lookup, application clipboard API, upload or storage; ordinary static hosting logs may exist. Local FormData is diagnostic only.

Primary references: [WHATWG association of controls and forms](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#association-of-controls-and-forms), [WHATWG constructing entry list](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-entry-list), [W3C WAI validating input](https://www.w3.org/WAI/tutorials/forms/validation/). [Framer Halden official listing](https://www.framer.com/marketplace/templates/halden/) broad editorial hierarchy only. Original code, illustrations and prose; no copied template/layout/examples, assets or affiliation.

[Model](docs/MODEL.md) · [Design](docs/DESIGN.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md)

## Verified deployment checkpoint — 29 December 2026

Exact source [8d67ea800](https://github.com/brajesh31-dev/form-ownership-proof-press/commit/8d67ea800a80f4825c12ba3bd16380cb6d48005c) passed [Pages](https://github.com/brajesh31-dev/form-ownership-proof-press/actions/runs/52623469196) with three Node test suites and all eight hosted Chromium viewport/motion journeys before deployment. [CodeQL](https://github.com/brajesh31-dev/form-ownership-proof-press/actions/runs/52623469194) passed both jobs; logs confirm four of four JavaScript files and two of two Actions workflow files scanned. At inspection the vulnerability, malware, code and secret scanning lists each showed zero open alerts. This is point-in-time verification, not a security guarantee.

The published model independently passed 498,960 assertions across all 648 routing states, 256 valid prior snapshots, 165,888 prior/draft pairs, 648 malformed receipt rejections and 65,280 changed Apply outcomes. The separate document-order oracle preserved duplicate mark names and distinguished association, successful entries and validation.

Live evidence: moving the external field to B and enabling beta retained form A's ink/alpha while form B's entries became mark=ring, stock=paper, mark=beta in physical document order; the native form property/attribute named form-b and the real draft SVG path was M150 96L249 62 while applied still used M150 96L51 62. Apply followed by a blank required mark made B invalid and a subsequent Apply was rejected without changing history1. Disabling the external field retained B ownership and elements, omitted its entry, restored form validity and made the real SVG route dashed 5 3. Removing form ownership and re-enabling it with blank mark left both forms valid; the external property and attribute were null and no route path rendered. Apply advanced history to3, Undo returned B with disabled route, Reset restored A ink=navy/mark=alpha/mark=ring, B stock=paper and history0. All entries are local fictional settings; no real form submission was performed.
