import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Cog, MapPin, Clock3, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSampleNavigation } from "./use-sample-navigation";
import { SampleFooter } from "./footer";
import "./sample.css";
import "./garage.css";

const base = "/samples/gate-end";
const services = [
  { name: "MOT testing", price: "£49", time: "Allow an hour", description: "Class 4 testing for cars and smaller vans. We’ll talk you through any advisories when you collect." },
  { name: "Annual servicing", price: "From £165", time: "Half a day", description: "Oil, filters and the checks your car is due. We agree the parts and price with you before we start." },
  { name: "Fault diagnosis", price: "From £60", time: "Initial hour", description: "A warning light, a rough idle or a noise you can’t place. We trace the fault and explain your options." },
  { name: "Brakes & suspension", price: "By estimate", time: "Inspection first", description: "From worn pads to a knock over bumps. We inspect the car and quote for the work it actually needs." },
  { name: "Tyres & punctures", price: "Repairs from £24", time: "Allow 45 minutes", description: "We remove the tyre to inspect the damage. If a repair is suitable, the price includes refitting and balancing the wheel." },
  { name: "Wheel alignment", price: "From £55", time: "Allow an hour", description: "For a car that pulls to one side or wears a tyre unevenly. We measure the alignment and show you the readings before and after adjustment." },
  { name: "Battery & charging", price: "Test £25", time: "30 minutes", description: "A slow start can come from the battery, starter or charging circuit. We test each in turn and explain the readings before quoting for parts." },
  { name: "Exhaust repairs", price: "By estimate", time: "Inspection first", description: "A rattle underneath or a louder note on acceleration? We check joints, hangers and sections on the lift and price the affected part." },
  { name: "Timing belts", price: "Vehicle-specific quote", time: "Usually a full day", description: "We check the interval against your engine and service history, then quote for the correct belt kit and any associated pump work." },
  { name: "Clutch replacement", price: "By estimate", time: "Road test first", description: "Tell us when the pedal feels different or the revs rise. We establish the cause and agree a fixed estimate before the gearbox comes out." },
  { name: "Cooling system", price: "Checks from £45", time: "Leave the car cold", description: "We pressure-test the cooling system and look for leaks at hoses, radiators and seals. The inspection price is agreed at drop-off." },
  { name: "Pre-trip check", price: "£35", time: "30 minutes", description: "A workshop check of tyres, fluid levels, lights and wipers before a long journey. You leave with a short list of anything needing attention." },
];
const jobs = [
  { car: "Ford Fiesta · Brakes", title: "A scrape on the school run", note: "The noise came from a sticking rear slider. With the wheel off we could show the owner why one pad had worn faster than the other. We priced the axle set and the slider together before starting." },
  { car: "Škoda Fabia · Electrics", title: "Slow to start on cold mornings", note: "The battery held its charge overnight. A voltage-drop test pointed to a tired earth connection, which we cleaned and retested before the afternoon collection." },
  { car: "Citroën Berlingo · Servicing", title: "A van needed back for deliveries", note: "The owner left the key at opening time. We had the filters ready against the registration, carried out the service and rang as soon as the van was back off the ramp." },
];
function bookUrl(name: string) {
  return base + "/booking?service=" + encodeURIComponent(name);
}

function Booking() {
  const selected = new URLSearchParams(location.search).get("service");
  const [service, setService] = useState(services.find((item) => item.name === selected)?.name ?? services[0].name);
  const [date, setDate] = useState("");
  const [done, setDone] = useState(false);
  return (
    <section className="garage-inner demo-wrap">
      <a className="demo-text-link" href={base + "/services"}>← Service guide</a>
      <h1>Request a slot.</h1>
      <div className="garage-book">
        {done ? <div role="status"><Check /><h2>Request preview</h2><p>{service} · {new Date(date + "T12:00:00").toLocaleDateString("en-GB", { dateStyle: "long" })}</p><p>In the live service, the workshop would contact you to agree a time. No appointment has been booked.</p><Button variant="outline" onClick={() => setDone(false)}>Change request</Button></div> :
          <form onSubmit={(event) => { event.preventDefault(); setDone(true); }}>
            <label className="demo-field">What does the car need?
              <select value={service} onChange={(event) => setService(event.target.value)}>{services.map((item) => <option key={item.name}>{item.name}</option>)}</select>
            </label>
            <label className="demo-field">Preferred weekday
              <Input type="date" required value={date} min={new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" })} onChange={(event) => {
                const next = event.target.value;
                const day = new Date(next + "T12:00:00").getDay();
                event.target.setCustomValidity(day === 0 || day === 6 ? "Choose a weekday when the workshop is open." : "");
                setDate(next);
              }} />
            </label>
            <p>Try the booking form with a preferred date. This sample sends nothing to a garage.</p>
            <Button className="demo-action">Preview request <ArrowRight /></Button>
          </form>}
        <aside><Clock3 /><h3>Dropping off</h3><p>Monday–Friday, 8am–6pm. Bring your keys and service book to the reception beside bay one.</p><h3>Your chosen service</h3><p>{services.find((item) => item.name === service)?.description}</p><p>If there’s a noise or a warning light, make a note of when it happens. It gives the technician a starting point at handover.</p></aside>
      </div>
    </section>
  );
}

function Workshop() {
  return <section className="garage-inner demo-wrap">
    <a className="demo-text-link" href={base}>← Back to Gate End</a>
    <h1>Inside the workshop.</h1>
    <div className="garage-work garage-profile"><div><p className="demo-meta">Unit 3 · Gate End Yard</p><h2>Three bays.<br />One family.</h2><p>When Pete took on Unit 3 it had one working ramp and a door that needed a shoulder to lift. The ramp has long since gone. The handwritten job book still sits on the reception desk.</p><p>These days his daughter Laura runs the diary and does the first inspection on most cars. Imran takes the diagnostic work, and Pete still likes the jobs that start with “it only makes the noise when…”</p></div><img src="/images/samples/brake-bay.jpg" alt="A technician inspecting an exposed brake disc on the ramp" /></div>
    <div className="garage-work-notes"><p className="demo-meta">From the job book</p><h2>Recent work.</h2><div className="garage-note-grid">{jobs.map((job) => <article key={job.car}><p className="demo-meta">{job.car}</p><h3>{job.title}</h3><p>{job.note}</p></article>)}</div></div>
    <div className="garage-price-list"><article><div><h2>Bring the old paperwork.</h2><p>A service book, last year’s advisory sheet or a receipt for a replacement belt can save a repeat job. Bring what you have and we’ll work through it at the desk.</p></div><a className="demo-text-link" href={base + "/services"}>Service guide <ArrowRight /></a></article></div>
  </section>;
}

export default function Garage() {
  const route = useSampleNavigation(base);
  const page = route.split("?")[0].split("/")[3];
  useEffect(() => {
    const title = page === "workshop" ? "Our workshop" : page === "services" ? "Services & prices" : page === "booking" ? "Request a slot" : "";
    document.title = (title ? title + " | " : "") + "Gate End Motor Works | Design sample by Jon Green";
  }, [page]);
  return (
    <>
      <header className="garage-header"><div className="demo-wrap demo-nav">
        <a href={base} className="garage-brand"><Cog aria-hidden="true" /><span>GATE END<small>MOTOR WORKS</small></span></a>
        <nav className="demo-links" aria-label="Workshop"><a href={base + "/services"} aria-current={page === "services" ? "page" : undefined}>Services & prices</a><a href={base + "/workshop"} aria-current={page === "workshop" ? "page" : undefined}>Our workshop</a><a href="#visit">Find us</a></nav><Button asChild className="demo-action"><a href={base + "/booking"}>Book a slot <ArrowUpRight /></a></Button>
      </div></header>
      <main key={route} tabIndex={-1} className="sample-enter">
        {page === "workshop" ? <Workshop /> : page === "booking" ? <Booking /> : page === "services" ? <section className="garage-inner demo-wrap">
          <a className="demo-text-link" href={base}>← The workshop</a>
          <h1>Services & prices.</h1><p>Prices include labour for the work described. Where the parts depend on your model, we price them against the registration before you commit.</p>
          <div className="garage-price-list">{services.map((item) => <article key={item.name}><div><span className="demo-meta">{item.time}</span><h2>{item.name}</h2><p>{item.description}</p></div><div><strong>{item.price}</strong><a className="demo-text-link" href={bookUrl(item.name)}>Request slot <ArrowRight /></a></div></article>)}</div>
        </section> : <>
          <section className="garage-hero">
            <img src="/images/samples/workshop.jpg" alt="A mechanic inspecting an engine by torchlight" />
            <div className="garage-hero-copy demo-wrap"><div className="demo-meta"><i /> Hillsborough, Sheffield</div>
              <h1>Your local<br />motor works<span>.</span></h1>
              <p>MOTs, servicing and repairs from a family workshop just off the high street.</p>
              <Button asChild className="demo-action"><a href={base + "/services"}>Explore services & prices <ArrowRight /></a></Button>
            </div>
          </section>
          <div className="garage-strip"><div className="demo-wrap"><span><MapPin /> Hillsborough, S6</span><span><Clock3 /> Mon–Fri · 8am–6pm</span><span><Check /> Estimates agreed before work</span></div></div>
          <section className="garage-work demo-wrap"><div><p className="demo-meta">In the workshop</p><h2>What’s the car in for?</h2>
            {services.slice(0, 5).map((item) => <a className="garage-service" key={item.name} href={bookUrl(item.name)}><b>{item.name}</b><span>{item.price}</span><ArrowUpRight /></a>)}
            <a className="demo-text-link" href={base + "/services"}>See all {services.length} workshop services <ArrowRight /></a>
          </div><img loading="lazy" src="/images/samples/inspection.jpg" alt="A mechanic checking a car in the workshop" /></section>
          <section className="garage-work-notes demo-wrap"><p className="demo-meta">Your first visit</p><h2>From keys to collection.</h2><div className="garage-note-grid">
            <article><h3>At the desk</h3><p>Tell Laura what you’ve noticed and when you need the car back. She’ll mark both on the job sheet and agree the initial inspection price.</p></article>
            <article><h3>On the ramp</h3><p>If we uncover anything extra, the tools go down and the phone comes out. You get the options and a price before we carry on.</p></article>
            <article><h3>On your way</h3><p>We’ll walk you through the invoice, show you the old parts if you’d like, and write down any jobs that can wait until your next visit.</p></article>
          </div></section>
          <section className="garage-work demo-wrap"><div><p className="demo-meta">From our job book</p><h2>{jobs[0].title}.</h2><p>{jobs[0].note}</p><a className="demo-text-link" href={base + "/workshop"}>Meet the team & read more jobs <ArrowRight /></a></div><img loading="lazy" src="/images/samples/brake-bay.jpg" alt="Inspecting the brake assembly with the wheel removed" /></section>
        </>}
        <section className="garage-visit" id="visit"><div className="demo-wrap"><div><p className="demo-meta">Visit the workshop</p><h2>Find Gate End.</h2></div><p><strong>Unit 3, Gate End Yard</strong><br />Hillsborough, Sheffield S6</p><p><strong>Monday to Friday</strong><br />8am–6pm · Reception by bay one</p></div></section>
      </main>
      <SampleFooter name="Gate End Motor Works" />
    </>
  );
}
