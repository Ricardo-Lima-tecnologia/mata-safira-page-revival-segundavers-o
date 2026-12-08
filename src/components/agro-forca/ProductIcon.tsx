type IconName = "bottle" | "powder" | "shield" | "truck" | "bag" | "payment" | "zoom" | "warning";

export function ProductIcon({ name }: { name: IconName }) {
  const paths = {
    bottle: (
      <>
        <path d="M9.5 3h5v3h-5z" />
        <path d="M8 6h8l1 3.5V20a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V9.5z" />
        <path d="M9.5 13h5" />
      </>
    ),
    powder: (
      <>
        <circle cx="6.5" cy="15.5" r="1" />
        <circle cx="11" cy="12.5" r="1" />
        <circle cx="16" cy="16.5" r="1" />
        <circle cx="9.5" cy="19" r="1" />
        <circle cx="14" cy="9" r="1" />
        <circle cx="18" cy="12" r="1" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3l7.5 3v5.5c0 4.8-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.7-7.5-9.5V6z" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
    truck: (
      <>
        <path d="M3 7h11v9H3z" />
        <path d="M14 10h4l3 3v3h-7z" />
        <circle cx="7" cy="17.5" r="1.8" />
        <circle cx="17" cy="17.5" r="1.8" />
      </>
    ),
    bag: (
      <>
        <path d="M5 20h14l-2-11H7z" />
        <path d="M9 9a3 3 0 0 1 6 0" />
      </>
    ),
    payment: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M6.5 9.5v5M17.5 9.5v5" />
      </>
    ),
    zoom: (
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4.5 4.5M11 8v6M8 11h6" />
      </>
    ),
    warning: (
      <>
        <path d="M12 3.5 2.8 19.5h18.4z" />
        <path d="M12 10v4.5M12 17.2v.3" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
