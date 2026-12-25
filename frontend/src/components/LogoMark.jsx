export function LogoMark({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 46 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Stylized bold AG monogram matching reference */}
      <path
        d="M11.6 3.5 2 26.5h5.7l1.8-4.6h6.4l1.8 4.6h5.7L13.8 3.5h-2.2Zm-0.4 13.7 2.2-5.7 2.2 5.7h-4.4Z"
        fill="currentColor"
      />
      <path
        d="M34.5 3.3c-6.8 0-11.8 4.8-11.8 11.7s5 11.7 11.9 11.7c4.5 0 8.1-1.9 9.9-5.1v-8h-10.3v4.4h5.3c-.6 2.1-2.4 3.5-4.9 3.5-3.9 0-6.5-2.7-6.5-6.5s2.6-6.5 6.4-6.5c2.1 0 3.7.8 4.8 2.2l3.8-3.2c-2-2.7-5-4.2-8.7-4.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
