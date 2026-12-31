import type { Metadata } from "next";

import { LegalPage } from "@/components/legal-page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${site.name} collects, uses and protects your data.`,
  // Drafts stay out of search results until legal review signs off.
  robots: { index: false, follow: true },
};

export default function PrivacyPage() {
  const email = site.contactEmail;
  return (
    <LegalPage title="Privacy policy" updated="December 31, 2026">
      <p>
        This policy explains what {site.legalEntity} (&quot;{site.name}&quot;, &quot;we&quot;,
        &quot;us&quot;) collects when you use this website and the {site.name} mobile app (together,
        the &quot;Services&quot;), how we use it, and the choices you have. Body scans and photos
        are sensitive, so we keep what we collect to what the Services need.
      </p>

      <h2>1. What we collect</h2>
      <h3>On this website</h3>
      <ul>
        <li>
          <strong>Waitlist details</strong> you give us: your email address, your phone platform
          (iPhone or Android) and whether you have had a DEXA scan.
        </li>
        <li>
          <strong>Technical data</strong> our hosting provider records when you load a page, such as
          IP address, browser type and the pages requested. We do not use advertising cookies or
          cross-site trackers on this website.
        </li>
        <li>
          <strong>Visit statistics</strong>: we use Vercel Web Analytics to count page views,
          referring sites, countries and device types. It sets no cookies and does not identify you
          or follow you to other sites.
        </li>
      </ul>
      <h3>In the app</h3>
      <ul>
        <li>
          <strong>Account data</strong>: email address and, if you use Sign in with Apple or Google,
          the identifier those services share with us.
        </li>
        <li>
          <strong>Profile data</strong>: sex (used to choose a body shape), birth year, height and
          preferred units.
        </li>
        <li>
          <strong>Body composition data</strong>: results from DEXA scans you sync or enter,
          including total and regional fat mass, lean mass, body fat percentage, visceral fat and
          bone density, and the date and provider of each scan.
        </li>
        <li>
          <strong>Body photos</strong>, only if you take them in the app. The app measures your
          front and side photos on your phone and saves the measurements (such as waist and hips)
          and the weight you enter with them to your account. You can also add a back photo; it is
          not measured, only kept with the set and, if you ask for an estimate, sent with it. The
          photos themselves stay on your phone: the app keeps them in its own private storage,
          separate for each account, so you can look back at them under &quot;Your photos&quot;.
          They are not uploaded to our servers or added to your photo library unless you tap
          &quot;Save to Photos&quot;. Your phone&apos;s own backup (such as iCloud Backup) may
          include them. You can delete them in the app at any time, and they are deleted from the
          phone when you delete your account or the app.
        </li>
        <li>
          <strong>Photo body-fat estimates</strong>, only if you tick the box that asks for one. A
          small copy of your photos (front, side and back if you took one), with location and other
          photo metadata removed and your face blurred on your phone, is sent once, together with
          your sex, age, height, weight, measurements and your earlier photo estimates (so new
          estimates stay consistent; your DEXA results are not sent), through our server to an AI
          model provider (Anthropic) that returns an estimated body-fat percentage and body
          measurements (such as waist, hips and chest), which we save to your account. With the same
          request the model also reads how you look, so the app can shape and color your 3D body
          after you: the size and definition of each muscle group, your hair type and color, and
          your skin tone. That reading is sent back to your phone and kept only there; our server
          does not store it. We save the estimate and measurements, not the photos: our server
          passes the photos on and does not keep them. Your phone finds your face only to blur it.
          If it can&apos;t find your face in the front or side photo, nothing is sent; a back photo
          with that problem is left out. Only your own face is blurred, so other people in the photo
          are not, and your hair stays visible. The photos kept on your phone are not blurred.
          Anthropic deletes them within 30 days, or keeps them for up to 2 years if its automated
          safety systems flag the request for possible misuse. You can ask for one estimate a week,
          plus one retry. If you also have DEXA scans, our server lines your photo estimates up with
          a scan taken within 7 days of them and adjusts later estimates by that gap, labeled
          &ldquo;calibrated to your DEXA&rdquo;; this is plain arithmetic on our server, and the AI
          model never sees your DEXA results. Estimates are approximate and are not a medical
          measurement.
        </li>
        <li>
          <strong>Provider connection status</strong>. When you connect a DEXA provider such as
          BodySpec, the sign-in token for that provider is stored only on your phone (in the iOS
          Keychain or Android Keystore). We store that a connection exists and when it last synced,
          not your provider password or token.
        </li>
        <li>
          <strong>Purchase status</strong> from the App Store or Google Play (through our payments
          provider) so we know which features you have unlocked. We never receive your card details.
        </li>
        <li>
          <strong>Diagnostics</strong>: crash reports and performance data, which do not include
          your body composition numbers or photos.
        </li>
      </ul>

      <h2>2. Consumer health data and your consent</h2>
      <p>
        Your body composition data and body photos are health data. We collect and process them only
        after you give separate, explicit consent in the app (before your first photo or scan, even
        if you never ask for an estimate), and only to provide the features you use: building and
        updating your 3D body, showing trends, comparisons and estimates. You can withdraw consent
        at any time in the app; we will then stop processing that data and delete it as described
        below. Residents of Washington, Nevada and other states with consumer health data laws have
        the rights described in section 8.
      </p>
      <p>
        We do not collect biometric identifiers such as face geometry, and we do not use your photos
        to identify you. The muscle, hair and skin-tone reading described above is used only to draw
        your 3D body, stays on your phone, and is never used to recognize you or to infer anything
        else about you.
      </p>

      <h2>3. How we use your data</h2>
      <ul>
        <li>
          To provide the Services: create your account, sync your scans and render your 3D body.
        </li>
        <li>To send you emails you asked for, such as beta invitations and launch news.</li>
        <li>
          To keep the Services secure, fix bugs and understand how features are used in aggregate.
        </li>
        <li>To comply with the law and enforce our terms.</li>
      </ul>
      <p>
        <strong>
          We do not sell your personal data, and we do not use your health data for advertising.
        </strong>
      </p>

      <h2>4. Improving our models (opt-in only)</h2>
      <p>
        We may ask whether you want to help improve our body composition estimates by letting us use
        your paired photos and scan results to train our models. This is off by default, is separate
        from your other consents, and you can turn it off at any time. Data used for training is
        de-identified first: we remove names, emails, account ids and photo metadata, and crop or
        blur faces. If you turn it off, we stop using your data for future training.
      </p>

      <h2>5. Who we share data with</h2>
      <p>
        We share data only with service providers that process it on our behalf under contract, and
        only as needed to run the Services:
      </p>
      <ul>
        <li>Cloud database, storage and authentication hosting (Supabase).</li>
        <li>
          AI model provider (Anthropic), only for photo body-fat estimates you ask for. Under its
          commercial terms it may not use this data to train its models. It deletes it within 30
          days, unless its safety systems flag a request for possible misuse, in which case it may
          keep it for up to 2 years.
        </li>
        <li>Website hosting (Vercel).</li>
        <li>Sign-in providers you choose (Apple, Google).</li>
        <li>Subscription management (RevenueCat), the App Store and Google Play.</li>
        <li>Crash reporting and email delivery providers.</li>
      </ul>
      <p>
        DEXA providers you connect send your scan results to the app at your request; we do not send
        your data back to them. We may disclose data if required by law, or as part of a merger or
        acquisition, in which case this policy continues to apply to your data.
      </p>

      <h2>6. How long we keep data</h2>
      <p>
        We keep account, profile and health data while your account is open. When you delete your
        account in the app, we delete your personal data within 30 days, except where the law
        requires us to keep it. Waitlist entries are kept until launch or until you ask us to remove
        them. De-identified training data that has already been used cannot be removed from a
        trained model.
      </p>

      <h2>7. Security</h2>
      <p>
        Data is encrypted in transit and at rest, and database access is restricted so each user can
        only read their own records. No system is perfectly secure, and we will notify you as the
        law requires if a breach affects your data.
      </p>

      <h2>8. Your rights</h2>
      <p>Depending on where you live, you may have the right to:</p>
      <ul>
        <li>Access the personal data we hold about you and get a copy of it.</li>
        <li>Correct inaccurate data.</li>
        <li>Delete your data, including your health data.</li>
        <li>Withdraw consent for health data processing or model training.</li>
        <li>Know which third parties we share your data with.</li>
        <li>Appeal a decision we make about your request.</li>
      </ul>
      <p>
        You can delete your account and data in the app, or email{" "}
        <a href={`mailto:${email}`}>{email}</a>. We will not discriminate against you for using
        these rights.
      </p>

      <h2>9. Children</h2>
      <p>
        The Services are only for adults: you must be 18 or older to create an account or use the
        app, and we do not knowingly collect data from anyone under 18. If you believe a child has
        given us data, contact us and we will delete it.
      </p>

      <h2>10. Where data is processed</h2>
      <p>
        We are based in the United States and process data in the United States. If you use the
        Services from elsewhere, your data will be transferred to the United States.
      </p>

      <h2>11. Changes to this policy</h2>
      <p>
        We will post updates here and change the date above. If we make material changes, such as
        new uses of health data, we will ask for your consent again in the app.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions or requests: <a href={`mailto:${email}`}>{email}</a>.
      </p>
    </LegalPage>
  );
}
