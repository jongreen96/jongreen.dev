import { useEffect, useState } from "react";
import { ArrowRight, Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useSampleNavigation } from "./use-sample-navigation";
import { SampleFooter } from "./footer";
import "./sample.css";
import "./shop.css";

import { pieces } from "./pottery";

type Piece = typeof pieces[number];
const money = (amount: number) => "£" + amount.toFixed(2);

const base = "/samples/fallow-form";
const studioUrl = base + "/studio";
const categories = ["All pieces", ...new Set(pieces.map((product) => product.category))];

export default function Shop() {
  const route = useSampleNavigation(base);
  const studio = route.split("?")[0].replace(/\/$/, "") === studioUrl;
  const [limit, setLimit] = useState(9);
  useEffect(() => {
    document.title = (studio ? "The studio | " : "") + "Fallow Form | Design sample by Jon Green";
  }, [studio]);

  const [category, setCategory] = useState("All pieces");
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [panel, setPanel] = useState<"piece" | "basket" | "checkout" | "receipt" | null>(null);
  const [piece, setPiece] = useState<Piece>(pieces[0]);
  const [lastTotal, setLastTotal] = useState(0);
  const collection = category === "All pieces" ? pieces : pieces.filter((product) => product.category === category);
  const lines = pieces.filter((product) => basket[product.file] > 0);
  const count = lines.reduce((sum, product) => sum + basket[product.file], 0);
  const subtotal = lines.reduce((sum, product) => sum + product.price * basket[product.file], 0);
  const delivery = subtotal >= 65 ? 0 : 4.5;
  useEffect(() => {
    setPanel(null);
  }, [route]);

  function change(product: Piece, amount: number) {
    setBasket((current) => ({ ...current, [product.file]: Math.max(0, (current[product.file] ?? 0) + amount) }));
  }
  return (
    <Dialog open={panel !== null} onOpenChange={(open) => { if (!open) setPanel(null); }}>
      <header className="shop-header demo-wrap">
        <nav aria-label="Shop" className="demo-links"><a href={base} aria-current={studio ? undefined : "page"}>Shop</a><a href={studioUrl} aria-current={studio ? "page" : undefined}>The studio</a></nav>
        <DialogTrigger asChild><Button variant="ghost" onClick={() => setPanel("basket")}><ShoppingBag /> Bag ({count})</Button></DialogTrigger>
      </header>
      <main key={route} tabIndex={-1} className={studio ? "sample-enter studio-page" : "sample-enter"}>
        {studio ? <>
          <section className="shop-studio shop-studio-page"><img src="/images/samples/potters-bench.jpg" alt="A potter finishing the edge of a clay vessel at the workbench" />
            <div><p className="demo-meta">Fallow Form · Derbyshire</p><h1>The studio</h1><p>On a Monday morning our old joiner’s shop smells of damp boards and fresh clay. There are two wheels by the window, one kiln at the back and just enough space between them to carry a tray of bowls.</p></div>
          </section>
          <section className="shop-notes demo-wrap"><div><p className="demo-meta">At the wheels</p><h2>Made between two people.</h2></div><div><p>Ruth throws the open shapes you see on the table. Kit makes the jugs and teapots, then pulls their handles while the bodies are still damp. They met taking evening shifts at a shared pottery and have split the bench ever since.</p><p>The Hearth mug started as the mug we kept beside the sink. After a winter of using it we widened the handle just enough to take two fingers. That version is still in the collection.</p></div></section>
          <section className="shop-studio"><img loading="lazy" src="/images/samples/ceramics.jpg" alt="Rows of handmade pots on the drying shelf" /><div><p className="demo-meta">On the drying shelves</p><h2>Three weeks<br />from the wheel.</h2><p>Fresh pots rest under cloth before we trim the feet. When the clay is dry, a first firing hardens it enough to dip in glaze. A second, hotter firing gives the surfaces their depth. We let the kiln cool for a full day before lifting the lid.</p></div></section>
          <section className="shop-notes demo-wrap"><div><p className="demo-meta">Kiln day</p><h2>Choosing the edit.</h2></div><div><p>We turn every piece over, smooth the foot and check that it sits evenly. We fill each pouring pot over the workshop sink. Only then do we measure, photograph and put the batch on the shelf.</p><a href={base} className="demo-text-link">Shop the kiln edit <ArrowRight /></a></div></section>
        </> : <>
        <div className="shop-masthead demo-wrap"><h1>Fallow <em>Form</em></h1><div className="demo-meta"><span>Handmade stoneware</span><span>Derbyshire, England</span></div></div>
        <section className="shop-collection demo-wrap" id="collection">
          <div className="shop-collection-head"><div><h2>The kiln edit</h2><p>Small runs of useful things, thrown and glazed by hand.</p></div>
            <div className="shop-filters" role="group" aria-label="Filter by piece">{categories.map((name) => <Button variant="ghost" key={name} aria-pressed={name === category} onClick={() => { setCategory(name); setLimit(9); }}>{name}</Button>)}</div>
          </div>
          <div className="shop-grid sample-enter" key={category}>{collection.slice(0, limit).map((product, index) => <article key={product.file}>
            <DialogTrigger asChild><button className="shop-product" onClick={() => { setPiece(product); setPanel("piece"); }}>
              <span className="shop-photo"><img loading={index < 3 ? "eager" : "lazy"} src={'/images/samples/' + product.file + '.jpg'} alt={product.name + ' in ' + product.finish.toLowerCase() + ' glaze'} /><span className="shop-plus" aria-hidden="true"><Plus /></span></span>
              <span className="shop-product-label"><strong>{product.name}</strong><span>£{product.price}</span></span>
              <span className="shop-finish">{product.finish} glaze</span>
            </button></DialogTrigger>
          </article>)}</div>
          <div className="shop-pagination"><span aria-live="polite">{Math.min(limit, collection.length)} of {collection.length} pieces</span>
            {limit < collection.length && <Button variant="outline" onClick={() => setLimit(limit + 9)}>Show more pieces <Plus /></Button>}
          </div>
        </section>
        <section id="studio" className="shop-studio"><img loading="lazy" src="/images/samples/ceramics.jpg" alt="Hand-built pots lining a wooden shelf in a ceramics studio" />
          <div><span className="demo-meta">From the studio</span><h2>Clay, glaze<br />and a little time.</h2><p>At our two wheels in Derbyshire, a mug takes three weeks from a lump of clay to the kiln shelf. A thumbprint under the handle or a run in the glaze is part of the piece.</p><a className="demo-text-link" href={studioUrl}>Inside the studio <ArrowRight /></a></div>
        </section>
        <section className="shop-notes demo-wrap"><div><p className="demo-meta">From our shelves to yours</p><h2>Delivery & care.</h2></div><div><h3>Wrapped at the bench</h3><p>We nest each piece in corrugated paper and pack the handles separately. UK delivery is £4.50, or free on orders of £65 and over. Allow two to four working days for us to dispatch your parcel.</p><h3>Living with your pots</h3><p>Warm a cold teapot with a little tap water first. Hand-wash sculptural pieces and let unglazed feet dry on a rack before returning them to a wooden shelf.</p></div></section>
        </>}
      </main>
      <SampleFooter name="Fallow Form Pottery" />
      <DialogContent className="demo-modal shop-modal">
        {panel === "piece" && <>
          <img className="shop-detail-image" src={'/images/samples/' + piece.file + '.jpg'} alt={piece.name} />
          <div className="demo-row"><DialogTitle>{piece.name}</DialogTitle><strong>£{piece.price}</strong></div>
          <DialogDescription>{piece.note}</DialogDescription>
          <dl className="shop-spec"><div><dt>Finish</dt><dd>{piece.finish}</dd></div><div><dt>Size</dt><dd>{piece.size}</dd></div><div><dt>Dispatch</dt><dd>2–4 working days · UK</dd></div></dl>
          <Button className="demo-action" onClick={() => { change(piece, 1); setPanel("basket"); }}>Add to bag <Plus /></Button>
        </>}
        {(panel === "basket" || panel === "checkout") && <>
          <DialogTitle>{panel === "basket" ? 'Your bag (' + count + ')' : "Checkout preview"}</DialogTitle>
          <DialogDescription>{panel === "basket" ? count ? "Your selection from the studio." : "Your bag is empty. Pick a piece from the kiln edit to start." : "Review this sample order. No payment or delivery details are needed."}</DialogDescription>
          {lines.map((product) => <div className="shop-line" key={product.file}><img src={'/images/samples/' + product.file + '.jpg'} alt="" /><div><b>{product.name}</b><small>{product.finish} · £{product.price} each</small>
            {panel === "basket" ? <div className="shop-quantity"><Button variant="ghost" size="icon" aria-label={'Remove one ' + product.name} onClick={() => change(product, -1)}><Minus /></Button><span>{basket[product.file]}</span><Button variant="ghost" size="icon" aria-label={'Add one ' + product.name} onClick={() => change(product, 1)}><Plus /></Button></div> : <small>Quantity {basket[product.file]}</small>}
          </div><strong>£{product.price * basket[product.file]}</strong></div>)}
          {count > 0 && <div className="shop-totals"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>UK delivery</span><span>{delivery ? money(delivery) : "Free"}</span></div><div><strong>Total</strong><strong>{money(subtotal + delivery)}</strong></div></div>}
          {count > 0 && <Button className="demo-action" onClick={() => {
            if (panel === "basket") setPanel("checkout");
            else { setLastTotal(subtotal + delivery); setBasket({}); setPanel("receipt"); }
          }}>{panel === "basket" ? "Review checkout" : "Finish demo order"} <ArrowRight /></Button>}
          {panel === "checkout" ? <Button variant="ghost" onClick={() => setPanel("basket")}>Back to bag</Button> :
            studio ? <Button asChild variant="ghost"><a href={base} onClick={() => setPanel(null)}>Continue browsing</a></Button> :
            <Button variant="ghost" onClick={() => setPanel(null)}>Continue browsing</Button>}
        </>}
        {panel === "receipt" && <><Check /><DialogTitle>Order preview complete</DialogTitle><DialogDescription>Your sample order came to {money(lastTotal)} including delivery. No payment was taken and no order will be sent.</DialogDescription><Button asChild className="demo-action"><a href={base} onClick={() => setPanel(null)}>Return to the collection</a></Button></>}
      </DialogContent>
    </Dialog>
  );
}
