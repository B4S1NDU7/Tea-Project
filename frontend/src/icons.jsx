const glyphs = {
  arrowDown: <><path d="M12 3.5v13" /><path d="m6.8 11.8 5.2 5.4 5.2-5.4" /><path d="M5 21h14" /></>,
  arrowLeft: <><path d="M20 12H4" /><path d="m10.5 5.5-6.5 6.5 6.5 6.5" /></>,
  arrowRight: <><path d="M4 12h16" /><path d="m13.5 5.5 6.5 6.5-6.5 6.5" /></>,
  badgeCheck: <><path d="m12 2.8 2.4 1.4 2.8-.1.9 2.6 2.2 1.7-.8 2.7.8 2.7-2.2 1.7-.9 2.6-2.8-.1-2.4 1.4-2.4-1.4-2.8.1-.9-2.6-2.2-1.7.8-2.7-.8-2.7 2.2-1.7.9-2.6 2.8.1L12 2.8Z" /><path d="m8.7 12.2 2.2 2.2 4.6-4.8" /></>,
  box: <><path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" /><path d="m4.5 7.5 7.5 4 7.5-4M12 12v8.4" /><path d="m8.2 5 7.7 4.1" /></>,
  check: <><path d="m4.5 12.5 4.7 4.6L19.7 6.8" /></>,
  circleUser: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="9" r="2.7" /><path d="M6.8 18.6c.8-2.5 2.6-3.8 5.2-3.8s4.4 1.3 5.2 3.8" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /><path d="M5 4.5 3.7 6M19 4.5 20.3 6" /></>,
  coffee: <><path d="M5 9h12v6.2A4.8 4.8 0 0 1 12.2 20h-2A5.2 5.2 0 0 1 5 14.8V9Z" /><path d="M17 10h1.2a2.8 2.8 0 1 1 0 5.6H17M8 5.8c0-1.1.8-1.5.8-2.8M12 6c0-1 .9-1.5.9-2.8" /><path d="M4 21h15" /></>,
  creditCard: <><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3.5 9.5h17M7 14.5h3" /><circle cx="17.3" cy="14.5" r=".6" /></>,
  leaf: <><path d="M19.8 4.2C11.3 4.1 5 6.8 5 12.6c0 3.1 2.2 5.2 5.3 5.2 6.2 0 9.5-6.5 9.5-13.6Z" /><path d="M4.2 20c2.8-4.8 6.7-8.3 12.2-11.2" /><path d="m8.4 14.4 3.5.3" /></>,
  logOut: <><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10" /><path d="M14 8l4 4-4 4M8 12h10" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /><circle cx="4" cy="7" r=".7" /><circle cx="4" cy="17" r=".7" /></>,
  minus: <><path d="M5 12h14" /></>,
  package: <><path d="m12 3 8 4.4v9.2L12 21l-8-4.4V7.4L12 3Z" /><path d="m4.5 7.7 7.5 4.1 7.5-4.1M12 12v8.6" /><path d="m8.2 5.1 7.6 4.2" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.4 15.4 4.3 4.3" /><path d="M8.2 10.8h5.2" /></>,
  shieldCheck: <><path d="M12 3 19 6v5.3c0 4.7-2.8 8-7 9.7-4.2-1.7-7-5-7-9.7V6l7-3Z" /><path d="m8.7 12.2 2.2 2.2 4.5-4.7" /></>,
  shoppingBag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" /><path d="M8 12h.1M16 12h.1" /></>,
  sparkles: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .9 2.2L22 18l-2.1.8L19 21l-.8-2.2L16 18l2.2-.8L19 15ZM5 3l.7 1.8L7.5 5.5l-1.8.7L5 8l-.7-1.8L2.5 5.5l1.8-.7L5 3Z" /></>,
  sprout: <><path d="M12 21V10" /><path d="M12 12C8 12 5 9.7 5 6c4.2-.4 7 1.7 7 6ZM12 15c0-4.2 2.9-6.8 7-6.7.1 4.1-2.8 6.7-7 6.7Z" /><path d="M8 21h8" /></>,
  trash: <><path d="M4 6.5h16M9 6.5V4h6v2.5M7 7l.8 13h8.4L17 7M10 10v6M14 10v6" /></>,
  truck: <><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7" /><circle cx="7.5" cy="18" r="2" /><circle cx="17.5" cy="18" r="2" /><path d="M17 10v3h4" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19v-1.4A4.6 4.6 0 0 1 8.1 13h1.8a4.6 4.6 0 0 1 4.6 4.6V19H3.5Z" /><path d="M15.5 5.5a2.8 2.8 0 0 1 0 5.5M16 13h.8a3.7 3.7 0 0 1 3.7 3.7V19h-4" /></>,
  x: <><path d="m6 6 12 12M18 6 6 18" /></>,
};

function Icon({ name, size = 20, ...props }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {glyphs[name]}
    </svg>
  );
}

export const ArrowDown = (props) => <Icon name="arrowDown" {...props} />;
export const ArrowLeft = (props) => <Icon name="arrowLeft" {...props} />;
export const ArrowRight = (props) => <Icon name="arrowRight" {...props} />;
export const BadgeCheck = (props) => <Icon name="badgeCheck" {...props} />;
export const Box = (props) => <Icon name="box" {...props} />;
export const Check = (props) => <Icon name="check" {...props} />;
export const CircleUserRound = (props) => <Icon name="circleUser" {...props} />;
export const Clock3 = (props) => <Icon name="clock" {...props} />;
export const Coffee = (props) => <Icon name="coffee" {...props} />;
export const CreditCard = (props) => <Icon name="creditCard" {...props} />;
export const Leaf = (props) => <Icon name="leaf" {...props} />;
export const LogOut = (props) => <Icon name="logOut" {...props} />;
export const Menu = (props) => <Icon name="menu" {...props} />;
export const Minus = (props) => <Icon name="minus" {...props} />;
export const Package = (props) => <Icon name="package" {...props} />;
export const Plus = (props) => <Icon name="plus" {...props} />;
export const Search = (props) => <Icon name="search" {...props} />;
export const ShieldCheck = (props) => <Icon name="shieldCheck" {...props} />;
export const ShoppingBag = (props) => <Icon name="shoppingBag" {...props} />;
export const Sparkles = (props) => <Icon name="sparkles" {...props} />;
export const Sprout = (props) => <Icon name="sprout" {...props} />;
export const Trash2 = (props) => <Icon name="trash" {...props} />;
export const Truck = (props) => <Icon name="truck" {...props} />;
export const Users = (props) => <Icon name="users" {...props} />;
export const X = (props) => <Icon name="x" {...props} />;
