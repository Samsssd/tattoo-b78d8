import Link from "next/link";
import { type ComponentType } from "react";
import {
  ArrowRight,
  Calendar,
  CreditCard,
  Image as ImageIcon,
  Palette,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";

const heroLabel = "Studio de tatouage — Réservation en ligne";
const heroTitleLine1 = "L'encre qui vous";
const heroTitleLine2 = "appartient.";
const heroSub =
  "Réservez votre créneau de tatouage en quelques minutes. Déposez vos inspirations, choisissez votre date, réglez l'acompte. Le reste n'est que de l'art.";
const heroCta = "Réserver ma séance";
const meta1 = "Acompte de 50€";
const meta2 = "Flash & personnalisé";
const meta3 = "Paiement sécurisé";

interface Step {
  num: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

const processLabel = "Le processus";
const processTitle = "Trois étapes, zéro friction.";

const steps: Step[] = [
  {
    num: "01",
    icon: Palette,
    title: "Choisissez votre projet",
    desc: "Flash existant ou dessin personnalisé, dites-nous ce que vous voulez porter sur votre peau.",
  },
  {
    num: "02",
    icon: Upload,
    title: "Déposez vos inspirations",
    desc: "Uploadez vos images de référence pour guider le travail de l'artiste avant la séance.",
  },
  {
    num: "03",
    icon: CreditCard,
    title: "Réservez et payez l'acompte",
    desc: "Sélectionnez votre date et réglez l'acompte de 50€ en ligne via Stripe. C'est confirmé.",
  },
];

interface Feature {
  icon: ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

const featuresLabel = "Pourquoi nous choisir";
const featuresTitle = "La précision avant tout.";

const features: Feature[] = [
  {
    icon: Sparkles,
    title: "Flash ou sur-mesure",
    desc: "Parcourez les flashes existants ou demandez un dessin unique pensé pour vous, dans votre style.",
  },
  {
    icon: ImageIcon,
    title: "Inspirations visuelles",
    desc: "Transmettez vos références visuelles directement à l'artiste. Il sait exactement ce que vous voulez.",
  },
  {
    icon: ShieldCheck,
    title: "Acompte sécurisé",
    desc: "Le paiement de 50€ est traité par Stripe en mode test. Aucune carte n'est réellement débitée.",
  },
  {
    icon: Calendar,
    title: "Suivi en temps réel",
    desc: "Suivez le statut de votre réservation à chaque étape, de la création jusqu'à la séance en studio.",
  },
];

const quoteText = "Chaque trait est une intention. Chaque ombre, une mémoire.";
const quoteAttribution = "— Le studio";

const closingTitle = "Prêt à passer à l'acte ?";
const closingSub =
  "Réservez votre créneau dès maintenant. L'atelier vous attend.";
const closingCta = "Commencer";

export default function HomePage() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
        <div
          className="glow-pulse pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, var(--color-blood) 0%, transparent 70%)",
          }}
        />

        <Reveal>
          <p className="section-label mb-8">{heroLabel}</p>
        </Reveal>

        <Reveal delay={0.1}>
          <h1 className="font-display text-5xl leading-[1.05] sm:text-6xl md:text-7xl lg:text-8xl">
            {heroTitleLine1}
            <br />
            <span className="text-blood-glow">{heroTitleLine2}</span>
          </h1>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-bone-dim md:text-lg">
            {heroSub}
          </p>
        </Reveal>

        <Reveal delay={0.3}>
          <Link href="/auth" className="btn-primary mt-10">
            {heroCta}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <Reveal delay={0.4}>
          <div className="mt-16 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs uppercase tracking-widest text-bone-faint">
            <span>{meta1}</span>
            <span className="text-ink-3">/</span>
            <span>{meta2}</span>
            <span className="text-ink-3">/</span>
            <span>{meta3}</span>
          </div>
        </Reveal>
      </section>

      {/* Process */}
      <section className="border-t border-line px-6 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="section-label">{processLabel}</p>
            <h2 className="font-display mt-4 text-3xl md:text-5xl">
              {processTitle}
            </h2>
          </Reveal>

          <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8">
            {steps.map((step, i: number) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.num} delay={i * 0.1}>
                  <div
                    className={`relative ${
                      i > 0 ? "md:border-l md:border-line md:pl-8" : ""
                    }`}
                  >
                    <div className="font-display text-7xl text-ink-3">
                      {step.num}
                    </div>
                    <div className="mt-6 flex h-12 w-12 items-center justify-center rounded-full border border-line-strong">
                      <Icon className="h-5 w-5 text-ember" />
                    </div>
                    <h3 className="font-display mt-6 text-xl md:text-2xl">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-bone-dim">
                      {step.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-line bg-ink-2 px-6 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="section-label">{featuresLabel}</p>
            <h2 className="font-display mt-4 text-3xl md:text-5xl">
              {featuresTitle}
            </h2>
          </Reveal>

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2">
            {features.map((feat, i: number) => {
              const Icon = feat.icon;
              return (
                <Reveal key={feat.title} delay={i * 0.08}>
                  <div className="group h-full border border-line p-8 transition-all duration-500 hover:border-line-strong hover:bg-ink-3">
                    <Icon className="h-6 w-6 text-ember" />
                    <h3 className="font-display mt-6 text-xl md:text-2xl">
                      {feat.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-bone-dim">
                      {feat.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quote */}
      <section className="border-t border-line px-6 py-24 md:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <p className="font-display text-2xl leading-relaxed md:text-4xl">
              {quoteText}
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-8 text-sm uppercase tracking-widest text-ember">
              {quoteAttribution}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="relative overflow-hidden border-t border-line bg-ink-2 px-6 py-24 text-center md:py-32">
        <div
          className="glow-pulse pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, var(--color-blood) 0%, transparent 70%)",
          }}
        />
        <Reveal>
          <h2 className="font-display text-3xl md:text-5xl">{closingTitle}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mx-auto mt-6 max-w-md text-bone-dim">{closingSub}</p>
        </Reveal>
        <Reveal delay={0.2}>
          <Link href="/auth" className="btn-primary mt-10">
            {closingCta}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
