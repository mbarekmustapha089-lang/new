import React from 'react';
import { X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-2">
    <h3 className="text-base font-semibold text-[#4D4237]">{title}</h3>
    <div className="text-sm leading-relaxed text-[#786B5D] space-y-2">{children}</div>
  </section>
);

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/50 p-3 sm:p-6 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="privacy-policy-title">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl bg-[#FAF6EE] border border-[#DFD5C5] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[#DFD5C5] bg-[#EDE5D6]">
          <h2 id="privacy-policy-title" className="font-display text-xl sm:text-2xl font-semibold text-[#4D4237]">Datenschutzerklärung</h2>
          <button type="button" onClick={onClose} aria-label="Datenschutzerklärung schließen" className="p-2 rounded-lg hover:bg-[#DFD5C5] text-[#4D4237]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 sm:px-7 py-6 space-y-6">
          <p className="text-sm leading-relaxed text-[#786B5D]">
            Mit dieser Datenschutzerklärung informieren wir Sie darüber, welche personenbezogenen Daten beim Besuch
            dieser Website und bei einer Bestellung verarbeitet werden, zu welchen Zwecken dies geschieht und welche
            Rechte Ihnen zustehen.
          </p>

          <Section title="1. Verantwortlicher">
            <p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:</p>
            <p>Fatih Akmese<br />Happinger Str. 77<br />83026 Rosenheim<br />Deutschland</p>
            <p>E-Mail: <a className="underline" href="mailto:th-sportwelt@outlook.de">th-sportwelt@outlook.de</a><br />
              WhatsApp/Telefon: 0176 57940581</p>
          </Section>

          <Section title="2. Allgemeine Hinweise und Rechtsgrundlagen">
            <p>Wir verarbeiten personenbezogene Daten nach der Datenschutz-Grundverordnung (DSGVO) und den geltenden
              Datenschutzvorschriften. Je nach Vorgang erfolgt die Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. b
              DSGVO (Vertrag oder vorvertragliche Maßnahmen), Art. 6 Abs. 1 lit. c DSGVO (gesetzliche Pflichten),
              Art. 6 Abs. 1 lit. f DSGVO (berechtigte Interessen, insbesondere sicherer und funktionsfähiger Betrieb)
              oder – soweit erforderlich – Art. 6 Abs. 1 lit. a DSGVO (Einwilligung).</p>
            <p>Personenbezogene Daten sind alle Informationen, mit denen Sie persönlich identifiziert werden können,
              beispielsweise Name, Anschrift, E-Mail-Adresse, Telefonnummer, Bestell- und Zahlungsinformationen.</p>
          </Section>

          <Section title="3. Hosting und Server-Protokolle">
            <p>Diese Website wird über Netlify bereitgestellt. Beim Aufruf der Website können durch den Hosting-Anbieter
              technisch erforderliche Verbindungsdaten verarbeitet werden, insbesondere IP-Adresse, Datum und Uhrzeit
              des Zugriffs, aufgerufene Seite, Browser- und Geräteinformationen sowie Referrer-Informationen.
              Die Verarbeitung dient der Auslieferung der Website, der Stabilität und der Abwehr von Missbrauch.</p>
            <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Die Protokolldaten werden durch den jeweiligen Anbieter
              nach dessen Sicherheits- und Löschfristen verarbeitet. Weitere Informationen finden Sie in den
              <a className="underline" href="https://www.netlify.com/privacy/" target="_blank" rel="noreferrer">Datenschutzhinweisen von Netlify</a>.</p>
          </Section>

          <Section title="4. Warenkorb und lokale Speicherung">
            <p>Wir speichern die von Ihnen ausgewählten Warenkorbartikel sowie Ihre Spracheinstellung lokal im Speicher
              Ihres Browsers (localStorage), damit diese bei einem erneuten Besuch verfügbar bleiben. Diese Angaben
              werden nicht zur Erstellung von Werbeprofilen verwendet. Sie können den lokalen Speicher jederzeit über
              die Einstellungen Ihres Browsers löschen; dadurch kann auch Ihr gespeicherter Warenkorb verloren gehen.</p>
            <p>Die Speicherung ist für die Bereitstellung der von Ihnen gewünschten Shop-Funktion erforderlich
              (Art. 6 Abs. 1 lit. b DSGVO bzw. § 25 Abs. 2 TDDDG, soweit dessen Voraussetzungen erfüllt sind).</p>
          </Section>

          <Section title="5. Kundenkonto, Google-Anmeldung und Firebase">
            <p>Für Kundenkonto, Bestellübersicht, Kundenprofil, Benachrichtigungen und Support-Chat verwenden wir
              Firebase-Dienste von Google (Firebase Authentication und Cloud Firestore). Bei der Anmeldung über Google
              werden insbesondere Ihre Google-Kontokennung, Ihr Name, Ihre E-Mail-Adresse und – sofern von Google
              bereitgestellt – Ihr Profilbild verarbeitet.</p>
            <p>Wenn Sie ein Kundenkonto nutzen, können außerdem Ihre Kontakt- und Lieferdaten, Spracheinstellung,
              Bestell- und Rechnungsdaten, Zahlungsreferenzen, Support-Nachrichten sowie Bestellstatus und
              Benachrichtigungen gespeichert werden. Diese Daten werden zur Kontoverwaltung, Vertragsabwicklung,
              Kundenkommunikation und Bereitstellung der Bestellfunktionen verwendet.</p>
            <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO; für die sichere Bereitstellung und Verwaltung des
              Dienstes ergänzend Art. 6 Abs. 1 lit. f DSGVO. Anbieter ist Google Ireland Limited bzw. – abhängig von
              der konkreten Dienstkonfiguration und Datenverarbeitung – ein weiteres Google-Unternehmen.
              Informationen: <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google-Datenschutzerklärung</a> und
              <a className="underline" href="https://firebase.google.com/support/privacy" target="_blank" rel="noreferrer">Firebase-Datenschutz</a>.</p>
          </Section>

          <Section title="6. Bestellungen und Zahlungsabwicklung">
            <p>Bei einer Bestellung verarbeiten wir die für die Abwicklung erforderlichen Angaben, insbesondere Name,
              Rechnungs- und Lieferanschrift, E-Mail-Adresse, gegebenenfalls Telefonnummer, bestellte Produkte,
              Mengen, Preise, Versandkosten und Bestellstatus. Die Daten werden zur Bearbeitung und Erfüllung Ihrer
              Bestellung sowie zur Erfüllung gesetzlicher Aufbewahrungspflichten verwendet.</p>
            <p>Bei Auswahl von PayPal wird die Zahlung über PayPal abgewickelt. Dabei werden die für die Zahlung
              erforderlichen Daten an PayPal übermittelt. Bei Auswahl der Kreditkartenzahlung wird Stripe eingebunden;
              Kartendaten werden über die Zahlungsoberfläche von Stripe verarbeitet und nicht von uns im Klartext
              gespeichert. Die Zahlungsanbieter verarbeiten Daten in eigener datenschutzrechtlicher Verantwortung
              und können Informationen auch außerhalb des Europäischen Wirtschaftsraums verarbeiten.</p>
            <p>Rechtsgrundlage für die Bestellabwicklung ist Art. 6 Abs. 1 lit. b DSGVO und für steuer- und
              handelsrechtliche Aufbewahrung Art. 6 Abs. 1 lit. c DSGVO. Die Zahlungsdienste werden erst im Rahmen
              des Bezahlvorgangs geladen bzw. genutzt.</p>
            <p>Weitere Informationen:
              <a className="underline" href="https://www.paypal.com/de/legalhub/paypal/privacy-full" target="_blank" rel="noreferrer">PayPal-Datenschutzhinweise</a> und
              <a className="underline" href="https://stripe.com/de/privacy" target="_blank" rel="noreferrer">Stripe-Datenschutzhinweise</a>.</p>
          </Section>

          <Section title="7. Kontakt per E-Mail, WhatsApp und Support-Chat">
            <p>Wenn Sie uns per E-Mail oder WhatsApp kontaktieren, verarbeiten wir Ihre Nachricht sowie die von Ihnen
              übermittelten Kontakt- und Inhaltsdaten, um Ihre Anfrage zu beantworten. Bei Nutzung von WhatsApp gelten
              zusätzlich die Datenschutzbestimmungen von WhatsApp/Meta. Bitte übermitteln Sie über diese Kanäle keine
              besonders sensiblen Daten.</p>
            <p>Wenn Sie den Support-Chat ohne Anmeldung verwenden, bleiben die eingegebenen Nachrichten nur während
              der laufenden Sitzung in Ihrem Browser. Wenn Sie angemeldet sind, können Chatnachrichten und die für
              den Chat erforderlichen Kontodaten in Firebase gespeichert werden.</p>
            <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO bei vertragsbezogenen Anfragen und ansonsten Art. 6
              Abs. 1 lit. f DSGVO (Bearbeitung und Beantwortung von Anfragen). Informationen:
              <a className="underline" href="https://www.whatsapp.com/legal/privacy-policy-eea" target="_blank" rel="noreferrer">WhatsApp-Datenschutzhinweise</a>.</p>
          </Section>

          <Section title="8. Empfänger und Übermittlung in Drittländer">
            <p>Eine Weitergabe erfolgt nur, soweit sie für Hosting, technische Bereitstellung, Kundenkonto,
              Zahlungsabwicklung, Versand, Kommunikation oder aufgrund gesetzlicher Pflichten erforderlich ist.
              Empfänger können insbesondere Netlify, Google/Firebase, PayPal, Stripe sowie von uns eingesetzte
              Versand- und Kommunikationsdienstleister sein.</p>
            <p>Bei einzelnen Anbietern kann eine Verarbeitung außerhalb des Europäischen Wirtschaftsraums, insbesondere
              in den USA, nicht ausgeschlossen werden. Eine solche Übermittlung erfolgt nach Maßgabe der Art. 44 ff.
              DSGVO, beispielsweise auf Grundlage eines Angemessenheitsbeschlusses oder geeigneter Garantien wie
              Standardvertragsklauseln, soweit diese im konkreten Fall eingesetzt werden.</p>
          </Section>

          <Section title="9. Speicherdauer">
            <p>Wir speichern personenbezogene Daten nur so lange, wie dies für die jeweiligen Zwecke erforderlich ist.
              Bestell-, Rechnungs- und Buchungsdaten bewahren wir entsprechend den gesetzlichen handels- und
              steuerrechtlichen Fristen auf. Daten aus Anfragen löschen wir, sobald die Anfrage abschließend
              bearbeitet ist und keine gesetzlichen Aufbewahrungspflichten oder berechtigten Gründe für eine weitere
              Speicherung bestehen. Kontodaten werden grundsätzlich bis zur Löschung des Kundenkontos gespeichert,
              soweit keine gesetzlichen Pflichten entgegenstehen.</p>
          </Section>

          <Section title="10. Ihre Rechte">
            <p>Sie haben im Rahmen der gesetzlichen Voraussetzungen das Recht auf Auskunft (Art. 15 DSGVO),
              Berichtigung (Art. 16 DSGVO), Löschung (Art. 17 DSGVO), Einschränkung der Verarbeitung (Art. 18 DSGVO),
              Datenübertragbarkeit (Art. 20 DSGVO) sowie Widerspruch gegen Verarbeitungen auf Grundlage von Art. 6
              Abs. 1 lit. e oder f DSGVO (Art. 21 DSGVO). Eine erteilte Einwilligung können Sie jederzeit mit Wirkung
              für die Zukunft widerrufen.</p>
            <p>Zur Ausübung Ihrer Rechte genügt eine Nachricht an
              <a className="underline" href="mailto:th-sportwelt@outlook.de">th-sportwelt@outlook.de</a>.
              Außerdem haben Sie das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren.</p>
          </Section>

          <Section title="11. Pflicht zur Bereitstellung von Daten">
            <p>Die für eine Bestellung als erforderlich gekennzeichneten Angaben benötigen wir zur Durchführung des
              Vertrags. Ohne diese Angaben können wir die Bestellung gegebenenfalls nicht annehmen oder ausführen.
              Die Nutzung der Website ohne Bestellung ist grundsätzlich auch ohne Kundenkonto möglich.</p>
          </Section>

          <Section title="12. Aktualität">
            <p>Diese Datenschutzerklärung hat den Stand 16. Dezember 2026. Wir passen sie an, wenn sich unsere
              Datenverarbeitungen oder die rechtlichen Anforderungen ändern.</p>
          </Section>

          <p className="text-xs text-[#9A8D7D] border-t border-[#DFD5C5] pt-4">
            Hinweis: Diese Erklärung beschreibt die anhand des derzeitigen Website-Codes erkennbaren Funktionen.
            Bitte prüfen Sie vor Veröffentlichung insbesondere die tatsächlichen Hosting- und Firebase-Standorte,
            die eingesetzten Auftragsverarbeitungsverträge, die Aufbewahrungsfristen und die tatsächliche
            Zahlungs- und Versandkonfiguration rechtlich.
          </p>
        </div>

        <div className="px-5 sm:px-7 py-4 border-t border-[#DFD5C5] flex justify-end">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl bg-[#64765F] text-white text-sm font-semibold hover:bg-[#566752]">
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
