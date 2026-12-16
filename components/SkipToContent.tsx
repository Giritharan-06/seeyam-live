export const mainContentId = "main-content";

export default function SkipToContent() {
  return <a className="skip-to-content" href={"#" + mainContentId}>Skip to main content</a>;
}
