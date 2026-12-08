import { AnimatedLogoLoader } from "./AnimatedLogoLoader";

export function PageLoader({ text = "Loading view" }: { text?: string }) {
  return <AnimatedLogoLoader text={text} />;
}
