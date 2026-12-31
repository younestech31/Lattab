import HeaderClient from './header/HeaderClient';

/**
 * Header is a thin server wrapper around HeaderClient.
 * Language, brand text, nav, and the active/transparent chrome must update
 * on client-side navigation/scroll; that state lives in HeaderClient,
 * which renders the <header id="main-header"> element itself.
 */
export default function Header() {
  return <HeaderClient />;
}
