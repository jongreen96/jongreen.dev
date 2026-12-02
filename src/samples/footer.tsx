export function SampleFooter({ name }: { name: string }) {
  return (
    <footer className="demo-footer">
      <div className="demo-wrap">
        <span>{name}</span>
        <span>Fictional business · {window.self === window.top ? <a href="/#samples">Jon Green design samples</a> : "Jon Green design sample"}</span>
      </div>
    </footer>
  );
}
