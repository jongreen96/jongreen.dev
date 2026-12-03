import { useEffect, useState } from "react";
import { Activity, ArrowDownToLine, ArrowRight, ArrowUpRight, Boxes, Check, ChevronRight, ClipboardList, Layers3, LayoutDashboard, MapPin, Package, Search, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSampleNavigation } from "./use-sample-navigation";
import { SampleFooter } from "./footer";
import "./sample.css";
import "./stockroom.css";

const stock = [
  { sku: "FP-104", name: "Cotton rag", spec: "A3 · 300gsm", bin: "A–04", colour: "#d9d5be", qty: 7, minimum: 12 },
  { sku: "FP-116", name: "Natural wove", spec: "A4 · 120gsm", bin: "A–06", colour: "#e4ddba", qty: 36, minimum: 10 },
  { sku: "FP-208", name: "Brick cover", spec: "SRA3 · 270gsm", bin: "B–02", colour: "#b06551", qty: 4, minimum: 8 },
  { sku: "FP-214", name: "Moss board", spec: "SRA3 · 350gsm", bin: "B–05", colour: "#909c70", qty: 18, minimum: 8 },
  { sku: "FP-302", name: "Midnight duplex", spec: "A3 · 290gsm", bin: "C–01", colour: "#424c69", qty: 0, minimum: 8 },
  { sku: "FP-311", name: "Tracing vellum", spec: "A3 · 90gsm", bin: "C–03", colour: "#c4d4c9", qty: 16, minimum: 6 },
  { sku: "FP-407", name: "Marigold text", spec: "A4 · 135gsm", bin: "D–02", colour: "#dfb15b", qty: 27, minimum: 10 },
  { sku: "FP-418", name: "Mist uncoated", spec: "A3 · 160gsm", bin: "D–04", colour: "#a6b8c5", qty: 22, minimum: 8 },
  { sku: "FP-121", name: "Ivory laid", spec: "A4 · 100gsm", bin: "A–07", colour: "#e8ddbd", qty: 42, minimum: 15 },
  { sku: "FP-128", name: "Deckle cream", spec: "A3 · 220gsm", bin: "A–08", colour: "#dfcfa7", qty: 11, minimum: 5 },
  { sku: "FP-132", name: "Mill white", spec: "SRA3 · 100gsm", bin: "A–09", colour: "#eeeae2", qty: 74, minimum: 25 },
  { sku: "FP-139", name: "Oat fleck", spec: "A4 · 170gsm", bin: "A–10", colour: "#cfbda0", qty: 19, minimum: 10 },
  { sku: "FP-221", name: "Russet cover", spec: "A3 · 300gsm", bin: "B–06", colour: "#ac6246", qty: 14, minimum: 6 },
  { sku: "FP-229", name: "Inkboard", spec: "SRA3 · 400gsm", bin: "B–07", colour: "#343f45", qty: 3, minimum: 10 },
  { sku: "FP-235", name: "Fawn kraft", spec: "SRA2 · 240gsm", bin: "B–08", colour: "#bb9568", qty: 32, minimum: 12 },
  { sku: "FP-241", name: "Chalk display board", spec: "A2 · 450gsm", bin: "B–09", colour: "#e9e5d6", qty: 17, minimum: 8 },
  { sku: "FP-323", name: "Glassine interleaf", spec: "A3 · 40gsm", bin: "C–04", colour: "#d9e0d6", qty: 21, minimum: 6 },
  { sku: "FP-330", name: "Silver tissue", spec: "500 × 750mm · 22gsm", bin: "C–05", colour: "#b2b6b1", qty: 9, minimum: 4 },
  { sku: "FP-336", name: "Letterpress soft", spec: "A4 · 350gsm", bin: "C–06", colour: "#e3d6c7", qty: 6, minimum: 10 },
  { sku: "FP-344", name: "Archive buff", spec: "A2 · 180gsm", bin: "C–07", colour: "#d4b88b", qty: 23, minimum: 8 },
  { sku: "FP-424", name: "Pool blue", spec: "A4 · 140gsm", bin: "D–05", colour: "#81b6c8", qty: 34, minimum: 10 },
  { sku: "FP-431", name: "Orchard text", spec: "A3 · 135gsm", bin: "D–06", colour: "#8ba079", qty: 12, minimum: 8 },
  { sku: "FP-438", name: "Blush uncoated", spec: "A4 · 160gsm", bin: "D–07", colour: "#d8ab9e", qty: 3, minimum: 6 },
  { sku: "FP-445", name: "Damson text", spec: "A4 · 135gsm", bin: "D–08", colour: "#845664", qty: 18, minimum: 6 },
];
type Item = typeof stock[number];
const orders = [
  { id: "PO–1084", supplier: "Pennine Paper Mill", slot: "Today · 10am–noon", note: "Two lines on one pallet. Split between aisles A and B before shelving.", lines: [{ sku: "FP-104", qty: 20 }, { sku: "FP-208", qty: 12 }] },
  { id: "PO–1085", supplier: "East Bank Papers", slot: "Today · 1–3pm", note: "Keep vellum wrapped until it reaches its shelf in aisle C.", lines: [{ sku: "FP-302", qty: 16 }, { sku: "FP-311", qty: 10 }] },
  { id: "PO–1086", supplier: "Foundry Board Co.", slot: "Tomorrow · 8–10am", note: "Heavy cover stock for the lower racks. Check the board corners before signing.", lines: [{ sku: "FP-229", qty: 18 }, { sku: "FP-241", qty: 8 }] },
  { id: "PO–1087", supplier: "Pennine Paper Mill", slot: "Tomorrow · noon–2pm", note: "Keep the letterpress packs flat in transit from the receiving bench.", lines: [{ sku: "FP-336", qty: 16 }, { sku: "FP-128", qty: 6 }] },
  { id: "PO–1088", supplier: "Moorland Colour House", slot: "Next week · morning run", note: "Match the blush shade reference on the outer wrap before putting it away.", lines: [{ sku: "FP-438", qty: 12 }, { sku: "FP-424", qty: 10 }, { sku: "FP-445", qty: 8 }] },
  { id: "PO–1083", supplier: "Moorland Colour House", slot: "Today · 8–9am", note: "Mist stock delivered in two cartons to the goods-in bench.", lines: [{ sku: "FP-418", qty: 12 }] },
  { id: "PO–1082", supplier: "West Yard Converting", slot: "Yesterday · 2–4pm", note: "Glassine and archive sheets received flat in board sleeves.", lines: [{ sku: "FP-323", qty: 10 }, { sku: "FP-344", qty: 12 }] },
];
type Order = typeof orders[number];
const movementSeed = [
  { sku: "FP-104", reason: "Trade order dispatched", delta: -5, time: "09:15" },
  { sku: "FP-418", reason: "Received PO–1083", delta: 12, time: "08:42" },
  { sku: "FP-208", reason: "Trade order dispatched", delta: -3, time: "08:30" },
  { sku: "FP-121", reason: "Letterhead run dispatched", delta: -8, time: "08:12" },
  { sku: "FP-229", reason: "Binder’s cover order", delta: -6, time: "Yesterday · 16:10" },
  { sku: "FP-438", reason: "Sample wallet assembly", delta: -2, time: "Yesterday · 15:45" },
  { sku: "FP-323", reason: "Received PO–1082", delta: 10, time: "Yesterday · 14:25" },
  { sku: "FP-344", reason: "Received PO–1082", delta: 12, time: "Yesterday · 14:25" },
  { sku: "FP-302", reason: "Last packs sent to bindery", delta: -4, time: "Yesterday · 13:55" },
  { sku: "FP-336", reason: "Wedding stationery order", delta: -5, time: "Yesterday · 11:40" },
  { sku: "FP-132", reason: "Print room collection", delta: -16, time: "Yesterday · 10:05" },
  { sku: "FP-214", reason: "Shelf count adjusted", delta: 1, time: "Yesterday · 08:50" },
];
const base = "/samples/folio-supply";
const navigation = [
  { name: "Overview", href: base, icon: LayoutDashboard }, { name: "Inventory", href: base + "/inventory", icon: Boxes },
  { name: "Purchase orders", href: base + "/orders", icon: ClipboardList }, { name: "Movements", href: base + "/movements", icon: Activity },
] as const;
type Filter = "All stock" | "Needs attention";
type Selection = { item: Item } | { order: Order };
const findItem = (sku: string) => stock.find((item) => item.sku === sku)!;
function StockStatus({ qty, minimum }: { qty: number; minimum: number }) {
  return <span className={'stock-status ' + (qty === 0 ? "empty" : qty < minimum ? "low" : "healthy")}>{qty === 0 ? "Out of stock" : qty < minimum ? "Low stock" : "In stock"}</span>;
}
function PaperName({ item }: { item: Item }) {
  return <span className="paper-name"><i style={{ backgroundColor: item.colour }} aria-hidden="true" /><span><b>{item.name}</b><small>{item.sku} · {item.spec}</small></span></span>;
}

export default function Stockroom() {
  const route = useSampleNavigation(base);
  const path = route.split("?")[0].replace(/\/$/, "");
  const screen = navigation.find((item) => item.href === path)?.name ?? "Overview";
  const [quantities, setQuantities] = useState<Record<string, number>>(() => Object.fromEntries(stock.map((item) => [item.sku, item.qty])));
  const [received, setReceived] = useState<string[]>(["PO–1083", "PO–1082"]);
  const [movements, setMovements] = useState(movementSeed);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [count, setCount] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All stock");
  const [notice, setNotice] = useState("");
  const low = stock.filter((item) => quantities[item.sku] < item.minimum);
  const pending = orders.filter((order) => !received.includes(order.id));
  const incoming = pending.reduce((sum, order) => sum + order.lines.reduce((n, line) => n + line.qty, 0), 0);
  const total = Object.values(quantities).reduce((sum, qty) => sum + qty, 0);
  const matches = (filter === "All stock" ? stock : low).filter((item) =>
    (item.name + " " + item.sku + " " + item.bin).toLowerCase().includes(query.toLowerCase().trim()));
  const selectedItem = selection && "item" in selection ? selection.item : null;
  const lastMove = selectedItem && movements.find((move) => move.sku === selectedItem.sku);
  const selectedOrder = selection && "order" in selection ? selection.order : null;

  useEffect(() => {
    setFilter(new URLSearchParams(location.search).get("stock") === "low" ? "Needs attention" : "All stock");
    setSelection(null); setQuery(""); setNotice("");
    document.title = screen + " | Folio Supply | Design sample by Jon Green";
  }, [route, screen]);
  function showItem(item: Item) { setCount(String(quantities[item.sku])); setSelection({ item }); }
  function adjust(item: Item) {
    const qty = Number(count);
    if (!count.trim() || !Number.isSafeInteger(qty) || qty < 0 || qty === quantities[item.sku]) return;
    const delta = qty - quantities[item.sku];
    setQuantities({ ...quantities, [item.sku]: qty });
    setMovements([{ sku: item.sku, reason: "Shelf count adjusted", delta, time: "Just now" }, ...movements]);
    setNotice(item.name + " adjusted to " + qty + " packs."); setSelection(null);
  }
  function receive(order: Order) {
    if (received.includes(order.id)) return;
    const next = { ...quantities };
    for (const line of order.lines) next[line.sku] += line.qty;
    setQuantities(next); setReceived([...received, order.id]);
    setMovements([...order.lines.map((line) => ({ sku: line.sku, reason: "Received " + order.id, delta: line.qty, time: "Just now" })), ...movements]);
    setNotice(order.id + " received. Stock levels updated."); setSelection(null);
  }
  function orderRow(order: Order) {
    return <button className="order-row" key={order.id} onClick={() => setSelection({ order })}><span className="stock-icon"><Truck /></span><span><b>{order.id}</b><small>{order.supplier}</small><small>{order.slot}</small></span><span className="order-state">{received.includes(order.id) ? "Received" : "Awaiting delivery"}</span><ChevronRight /></button>;
  }
  function movementRow(move: typeof movementSeed[number], index: number) {
    return <button className="stock-move" key={index} onClick={() => showItem(findItem(move.sku))}><PaperName item={findItem(move.sku)} /><span>{move.reason}<small>{move.time}</small></span><strong>{move.delta > 0 ? "+" : ""}{move.delta}</strong></button>;
  }
  function stockTable(items: Item[]) {
    return <div className="stock-scroll"><table className="stock-table"><thead><tr><th scope="col">Paper stock</th><th scope="col">Bin</th><th scope="col">Packs</th><th scope="col">Status</th></tr></thead>
      <tbody>{items.map((item) => <tr key={item.sku}><th scope="row"><button onClick={() => showItem(item)}><PaperName item={item} /></button></th><td>{item.bin}</td><td>{quantities[item.sku]}</td><td><StockStatus qty={quantities[item.sku]} minimum={item.minimum} /></td></tr>)}</tbody></table>
      {items.length === 0 && <p className="stock-empty">{query ? "No stock matches your search." : "All items are above their reorder level."}</p>}</div>;
  }
  return (
    <div className="stock-app">
      <aside className="stock-sidebar"><div className="stock-brand"><Layers3 /><strong>Folio Supply</strong></div>
        <span className="stock-nav-label demo-meta">Stockroom</span>
        <nav aria-label="Stockroom">{navigation.map(({ name, href, icon: Icon }) => <Button asChild key={name} variant="ghost"><a href={href} aria-current={screen === name ? "page" : undefined}><Icon />{name}</a></Button>)}</nav>
        <div className="stock-location"><MapPin /><span><b>Sheffield depot</b><small>Main warehouse</small></span></div>
      </aside>
      <div className="stock-body">
        <header className="stock-top"><span>Workspace <ChevronRight /> <strong>{screen}</strong></span><span className="stock-user" aria-label="Alex Hart, stock controller"><i>AH</i> Alex Hart</span></header>
        <main className="stock-main sample-enter" tabIndex={-1} key={screen}>
          <div className="stock-heading"><div><p className="demo-meta">Sheffield depot</p><h1>{screen === "Overview" ? "Stock overview" : screen}</h1><p>{({ Overview: "Stock on the shelves and deliveries on the way.", Inventory: "Find a paper, check its location and adjust a shelf count.", "Purchase orders": "Review incoming paper and book it into the stockroom.", Movements: "Receipts, dispatches and shelf counts in posting order." })[screen]}</p></div>
            {screen === "Overview" && <Button asChild className="demo-action"><a href={base + "/orders"}><ArrowDownToLine /> Receive stock</a></Button>}
          </div>
          {notice && <p className="stock-notice" role="status"><Check /> {notice}</p>}
          {screen === "Overview" && <>
            <div className="stock-metrics">
              <a href={base + "/inventory"}><span><Boxes /> On hand</span><strong>{total}</strong><small>Packs across {stock.length} paper stocks</small></a>
              <a href={base + "/inventory?stock=low"}><span><Activity /> Below reorder level</span><strong>{low.length}</strong><small>Stock lines to review</small></a>
              <a href={base + "/orders"}><span><Truck /> Inbound</span><strong>{incoming}</strong><small>Packs on {pending.length} open orders</small></a>
            </div>
            <div className="stock-overview-grid"><section className="stock-panel"><div className="panel-heading"><h2>Stock health</h2><Package /></div>
              <div className="stock-health"><div className="health-bar" aria-hidden="true">{stock.map((item) => <i key={item.sku} className={quantities[item.sku] === 0 ? "empty" : quantities[item.sku] < item.minimum ? "low" : "healthy"} />)}</div>
                <div className="health-key"><span><i className="healthy" /> In stock <b>{stock.length - low.length}</b></span><span><i className="low" /> Low <b>{low.filter((item) => quantities[item.sku] > 0).length}</b></span><span><i className="empty" /> Out <b>{low.filter((item) => quantities[item.sku] === 0).length}</b></span></div></div>
            </section><section className="stock-panel"><div className="panel-heading"><h2>Next delivery</h2><Truck /></div>{pending[0] ? orderRow(pending[0]) : <p className="stock-empty">All deliveries received.</p>}</section></div>
            <section className="stock-panel"><div className="panel-heading"><h2>Needs attention</h2><a className="stock-link" href={base + "/inventory?stock=low"}>View stock <ArrowUpRight /></a></div>{stockTable(low)}</section>
            <section className="stock-panel stock-recent"><div className="panel-heading"><h2>Latest movements</h2><a className="stock-link" href={base + "/movements"}>Open ledger <ArrowUpRight /></a></div>{movements.slice(0, 4).map(movementRow)}</section>
          </>}
          {screen === "Inventory" && <section className="stock-panel"><div className="stock-tools"><label><Search /><Input aria-label="Search stock" placeholder="Search name, SKU or bin" value={query} onChange={(event) => setQuery(event.target.value)} /></label><select className="demo-select" aria-label="Stock filter" value={filter} onChange={(event) => setFilter(event.target.value as Filter)}><option>All stock</option><option>Needs attention</option></select></div>{stockTable(matches)}</section>}
          {screen === "Purchase orders" && <section className="stock-panel"><div className="panel-heading"><h2>Supplier orders</h2><small>{pending.length} awaiting delivery</small></div>{orders.map(orderRow)}</section>}
          {screen === "Movements" && <section className="stock-panel"><div className="panel-heading"><h2>Stock ledger</h2><small>{movements.length} entries</small></div>{movements.map(movementRow)}</section>}
        </main>
        <SampleFooter name="Folio Supply · Stockroom" />
      </div>
      <Dialog open={selection !== null} onOpenChange={(open) => { if (!open) setSelection(null); }}><DialogContent className="demo-modal stock-modal">
        {selectedItem && <>
          <p className="demo-meta">{selectedItem.sku} · Bin {selectedItem.bin}</p><DialogTitle>{selectedItem.name}</DialogTitle><DialogDescription>{selectedItem.spec} · Stock record</DialogDescription>
          <div className="stock-detail-numbers"><div><small>On hand</small><b>{quantities[selectedItem.sku]} packs</b></div><div><small>Reorder level</small><b>{selectedItem.minimum} packs</b></div></div>
          <div className="stock-item-history"><h3>Last movement</h3><p>{lastMove ? lastMove.reason + " · " + (lastMove.delta > 0 ? "+" : "") + lastMove.delta + " packs · " + lastMove.time : "No movements in this ledger period."}</p></div>
          <form onSubmit={(event) => { event.preventDefault(); adjust(selectedItem); }}><label className="demo-field">New shelf count (packs)<Input type="number" required min="0" max="99999" step="1" value={count} onChange={(event) => setCount(event.target.value)} /></label><Button className="demo-action" disabled={!count.trim() || Number(count) === quantities[selectedItem.sku]}>Save count</Button></form>
          {pending.filter((order) => order.lines.some((line) => line.sku === selectedItem.sku)).map((order) => <button key={order.id} className="stock-link" onClick={() => setSelection({ order })}>View incoming order {order.id} <ArrowRight /></button>)}
        </>}
        {selectedOrder && <>
          <p className="demo-meta">Purchase order</p><DialogTitle>{selectedOrder.id}</DialogTitle><DialogDescription>{selectedOrder.supplier} · {received.includes(selectedOrder.id) ? "Received at Sheffield depot" : "Deliver to Sheffield depot"}</DialogDescription>
          <div className="stock-item-history"><h3>{selectedOrder.slot}</h3><p>{selectedOrder.note}</p></div>
          {selectedOrder.lines.map((line) => <div className="stock-order-line" key={line.sku}><PaperName item={findItem(line.sku)} /><strong>{line.qty} packs</strong></div>)}
          {received.includes(selectedOrder.id) ? <p className="stock-notice"><Check /> Received into stock</p> : <Button className="demo-action" onClick={() => receive(selectedOrder)}><ArrowDownToLine /> Receive delivery</Button>}
        </>}
      </DialogContent></Dialog>
    </div>
  );
}
