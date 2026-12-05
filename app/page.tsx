import Link from "next/link";
import { library } from "@/lib/library";
import SearchForm from "@/components/SearchForm";

export default function Home() {
  return (
    <>
      <h1>Get your OAuth app ready to launch</h1>
      <p className="lead">
        Before your agent's users can connect an app, you may need to register an OAuth app with the provider and get it
        approved. Look up an app to see how hard that is, how long it takes, and what an agent can do for you.
      </p>

      <SearchForm />

      <h2>Library</h2>
      <div className="cards">
        {library.map((g) => (
          <Link key={g.slug} href={`/guides/${g.slug}`} className="card">
            <div className="row">
              <b>{g.name}</b>
              <span className={`level ${g.difficulty}`}>{g.difficulty}</span>
            </div>
            <p className="muted">{g.category}</p>
            <p>
              <b>Wait:</b> {g.time.approvalWait}
            </p>
            <p><b>To production:</b> {g.time.toProduction}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
