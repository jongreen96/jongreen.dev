import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSampleNavigation } from "./use-sample-navigation";
import { SampleFooter } from "./footer";
import "./sample.css";
import "./cafe.css";

const base = "/samples/half-eight";
const menus = {
  Coffee: [
    ["House espresso", "A double shot of our Brazil & Colombia blend", "2.80"],
    ["Flat white", "Double espresso, steamed milk, 6oz", "3.60"],
    ["Batch brew", "A rotating single origin, brewed fresh each morning", "3.40"],
    ["Mocha", "Dark chocolate, espresso and warm milk", "4.10"],
    ["Cortado", "A double shot cut with warm milk, served short", "3.20"],
    ["Long black", "Our house espresso over hot water", "3.10"],
    ["Iced latte", "Cold milk over espresso and a tall glass of ice", "3.90"],
  ],
  Bakery: [
    ["Butter croissant", "Flaky, all-butter layers, baked golden", "3.20"],
    ["Cardamom knot", "Soft dough with cardamom sugar", "3.80"],
    ["Almond financier", "Brown butter, lemon zest and flaked almonds", "3.10"],
    ["Plum friand", "Ground almonds, browned butter and a pocket of plum", "3.60"],
    ["Cheddar scone", "Baked with mustard seed, served with salted butter", "3.50"],
    ["Chocolate rye cookie", "Dark chocolate chunks, rye flour and sea salt", "2.90"],
  ],
  Kitchen: [
    ["Eggs on toast", "Soft scramble, chives and buttered sourdough", "7.50"],
    ["The cheese toastie", "Mature cheddar, onion jam and house pickles", "8.00"],
    ["Seasonal soup", "Roast squash, sage and a slice of sourdough", "6.80"],
    ["Mushrooms on toast", "Garlic field mushrooms, parsley and a spoon of crème fraîche", "8.40"],
    ["White bean bowl", "Warm beans, lemon dressing, crispy shallots and bread", "8.20"],
    ["Pear & tahini porridge", "Oats simmered in oat milk, poached pear and toasted seeds", "6.40"],
  ],
  Teapot: [
    ["Breakfast tea", "A strong Assam blend, served by the pot", "3.00"],
    ["Earl Grey", "Black tea scented with bergamot", "3.20"],
    ["Peppermint", "Whole dried peppermint leaves", "2.90"],
    ["Lemon verbena", "A light, citrusy infusion for a second pot", "3.10"],
  ],
};
type Menu = keyof typeof menus;
const photos = [
  { file: "breakfast", caption: "Coffee and a croissant in the window seat" },
  { file: "counter", caption: "Breakfast for two at the café" },
  { file: "cafe-window", caption: "Morning light in the front room" },
  { file: "cafe-bar", caption: "The coffee counter before the morning rush" },
];

function hoursToday() {
  const london = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/London" }).format(new Date());
  if (london < "08:30") return "Opening today at 8.30am";
  if (london >= "16:00") return "Back tomorrow at 8.30am";
  return "Open today until 4pm";
}

function CafeStory() {
  return <>
    <section className="cafe-cover cafe-inside"><div className="cafe-intro"><p className="demo-meta">Half Eight · Our story</p><h1>The spare<br /><em>table.</em></h1><p>Before there was a counter, there was a borrowed kitchen table and a queue of neighbours asking what we were opening.</p></div><figure className="cafe-postcard"><img src="/images/samples/cafe-window.jpg" alt="Wooden chairs beside the shelves in the front room" /></figure></section>
    <section className="cafe-menu demo-wrap"><div><p className="demo-meta">Abbeydale Road</p><h2>First light.</h2></div><div className="cafe-reading"><p>When sisters Nell and Alice took the keys to the old greengrocer’s, the sloping fruit shelves were still in the window. They kept the shelves, scrubbed the floor and carried their mum’s pine table in through the back.</p><p>For the first month Nell poured filter coffee while Alice baked a single tray of knots at a time. They opened at half past eight because that was when the first tray was cool enough to pull apart. The name stuck.</p></div></section>
    <section className="cafe-story"><div className="demo-wrap"><p className="demo-meta">Behind the counter</p><h2>Two ends of the kitchen.</h2><p>Alice still rubs the cardamom sugar by hand. Nell dials in the espresso before opening and leaves a little tasting cup by the grinder. Everyone takes a turn chalking the soup and the last bake onto the board.</p></div></section>
    <section className="cafe-menu demo-wrap"><div><p className="demo-meta">Pull up a chair</p><h2>The long table.</h2></div><div className="cafe-reading"><p>The borrowed table now lives at the back. On the first Sunday of the month it becomes a book swap. Bring something you’ve finished, pick up something unfamiliar, or stay for coffee and read the first few pages.</p><p>There’s no booking list. The swap runs from 10am until noon, and the rest of the café serves its usual breakfast.</p><a className="demo-text-link" href={base + "/visit"}>Plan your visit <ArrowRight /></a></div></section>
  </>;
}

function CafeVisit() {
  return <>
    <section className="cafe-cover cafe-inside"><div className="cafe-intro"><p className="demo-meta">Nether Edge, Sheffield</p><h1>Find <em>us.</em></h1><p>Look for the old greengrocer’s on the corner of Abbeydale Road and Fig Lane. Come straight to the counter and we’ll find you a seat.</p></div><figure className="cafe-postcard"><img src="/images/samples/cafe-bar.jpg" alt="Sunlight on the café counter and coffee equipment" /></figure></section>
    <section className="cafe-menu demo-wrap"><div><p className="demo-meta">Every day</p><h2>Before you come.</h2><a className="demo-text-link" href={base + "#menu"}>Read the menu <ArrowRight /></a></div><div><ul>
      <li><div><h3>When to stop by</h3><p>Doors open at 8.30am. Lunch starts at 11.30am, the kitchen closes at 3pm, and the last coffees go out just before 4pm.</p></div></li>
      <li><div><h3>Getting in</h3><p>The main door has a level threshold. There’s room for a wheelchair or pushchair at the end of the long table, and the customer toilet is on the same floor.</p></div></li>
      <li><div><h3>Walk-ins and takeaway</h3><p>Choose any free table. For takeaway, join the queue by the grinder. We’re happy to fill a clean reusable cup.</p></div></li>
      <li><div><h3>Coming with a dog?</h3><p>Well-behaved dogs on short leads are welcome. You’ll find a water bowl just inside the door.</p></div></li>
    </ul></div></section>
  </>;
}

export default function Cafe() {
  const [menu, setMenu] = useState<Menu>("Coffee");
  const [photo, setPhoto] = useState(0);
  const image = photos[photo];
  const route = useSampleNavigation(base);
  const page = route.split("?")[0].split("/")[3];
  useEffect(() => {
    const title = page === "story" ? "Our story | " : page === "visit" ? "Visit us | " : "";
    document.title = title + "Half Eight | Design sample by Jon Green";
  }, [page]);
  return (
    <>
      <header className="cafe-header"><div className="demo-wrap demo-nav">
        <a className="cafe-wordmark" href={base}><Coffee /> Half Eight</a>
        <nav className="demo-links" aria-label="Café"><a href={base + "#menu"}>Menu</a><a href={base + "/story"} aria-current={page === "story" ? "page" : undefined}>Our story</a><a href={base + "/visit"} aria-current={page === "visit" ? "page" : undefined}>Visit us</a></nav>
      </div></header>
      <main id="top" key={route} tabIndex={-1} className="sample-enter">
        {page === "story" ? <CafeStory /> : page === "visit" ? <CafeVisit /> : <>
        <section className="cafe-cover">
          <div className="cafe-intro">
            <span className="demo-meta">Coffee house & kitchen · Sheffield</span>
            <h1>Half<br /><em>Eight</em></h1>
            <p>Coffee, something warm from the oven, and a window seat on Abbeydale Road.</p>
            <a className="cafe-menu-link" href="#menu">On the menu <ArrowDown /></a>
          </div>
          <figure className="cafe-postcard">
            <img src={'/images/samples/' + image.file + '.jpg'} alt={image.caption} />
            <figcaption><span aria-live="polite">{image.caption}</span><div>
              <Button variant="ghost" size="icon" aria-label="Previous café photograph" onClick={() => setPhoto((photo + photos.length - 1) % photos.length)}><ArrowLeft /></Button>
              <Button variant="ghost" size="icon" aria-label="Next café photograph" onClick={() => setPhoto((photo + 1) % photos.length)}><ArrowRight /></Button>
            </div></figcaption>
          </figure>
        </section>
        <div className="cafe-hours"><div className="demo-wrap"><span>{hoursToday()}</span><span>Abbeydale Road · Walk-ins welcome</span></div></div>
        <section id="menu" className="cafe-menu demo-wrap">
          <div><p className="demo-meta">Served from 8.30am</p><h2>The menu.</h2><p>Our usual favourites. The cake stand changes with the oven.</p></div>
          <div><div className="cafe-categories" aria-label="Menu categories" role="group">{(Object.keys(menus) as Menu[]).map((name) => <Button key={name} variant="ghost" aria-pressed={menu === name} onClick={() => setMenu(name)}>{name}</Button>)}</div>
            <ul key={menu} className="sample-enter">{menus[menu].map(([name, description, price]) => <li key={name}><div><h3>{name}</h3><p>{description}</p></div><span>£{price}</span></li>)}</ul>
            <p className="cafe-menu-note">Oat milk is always available. Ask at the counter about ingredients and allergens.</p>
          </div>
        </section>
        <section className="cafe-counter demo-wrap"><div><p className="demo-meta">On the counter</p><h2>This week’s bakes.</h2></div><div><h3>Midweek loaf</h3><p>Tuesday to Thursday, Alice slices a lemon and poppy seed loaf thick enough to eat with a fork. £3.70 a slice, from 10am.</p></div><div><h3>Weekend tray</h3><p>On Saturday and Sunday the second oven shelf is for pear and ginger buns. Look by the till for the first tray at 9.30am. £3.90 each.</p></div></section>
        <section id="story" className="cafe-story"><div className="demo-wrap"><p className="demo-meta">Our story</p><h2>It started with a spare table.</h2><p>We opened Half Eight in an old greengrocer’s, with one espresso machine and a table borrowed from home. The front window still gets the best morning light. These days there’s a kitchen out back and a few more chairs.</p><a className="demo-text-link" href={base + "/story"}>Read our story <ArrowRight /></a></div></section>
        </>}
        <section id="visit" className="cafe-visit demo-wrap"><div><p className="demo-meta">Find our door</p><h2>Come by.</h2></div><div><h3>Abbeydale Road</h3><p>At the corner of Fig Lane<br />Nether Edge, Sheffield</p></div><div><h3>Every day</h3><p>8.30am–4pm · Kitchen until 3pm<br />Step-free entrance and indoor seating.</p>{page !== "visit" && <a className="demo-text-link" href={base + "/visit"}>Visiting Half Eight <ArrowRight /></a>}</div></section>
      </main>
      <SampleFooter name="Half Eight Coffee House" />
    </>
  );
}
