import ContactForm from "@/components/ContactForm";
import { getSettings } from "@/lib/settings";

export default async function Contact({ as = "h2" }: { as?: "h1" | "h2" }) {
  const Heading = as;
  const s = await getSettings();
  return (
    <section className="s contact" id="contact">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-num">{s.section_contact_eyebrow}</span>
            <Heading dangerouslySetInnerHTML={{ __html: s.section_contact_title_html }} />
          </div>
          <p className="lede">{s.section_contact_lede}</p>
        </div>

        <div className="contact-grid">
          <aside className="contact-info">
            {s.contact_email && (
              <div className="info-row">
                <span className="label">Email</span>
                <span className="value"><a href={`mailto:${s.contact_email}`}>{s.contact_email}</a></span>
              </div>
            )}
            {s.contact_location && (
              <div className="info-row">
                <span className="label">Based in</span>
                <span className="value">{s.contact_location}</span>
              </div>
            )}
            {s.contact_availability && (
              <div className="info-row">
                <span className="label">Availability</span>
                <span className="value">{s.contact_availability}</span>
              </div>
            )}
            {s.contact_response_time && (
              <div className="info-row">
                <span className="label">Response time</span>
                <span className="value">{s.contact_response_time}</span>
              </div>
            )}
            <div className="info-row contact-next">
              <span className="label">What happens next</span>
              <ol>
                <li>Your note goes straight to Deepti’s inbox.</li>
                <li>You get a personal reply by email, usually within 48 hours.</li>
                <li>For research or advisory work, a short call to scope it comes next.</li>
              </ol>
            </div>
          </aside>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
