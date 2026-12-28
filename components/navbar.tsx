"use client";

import { cn } from "@heroui/react";
import { type ComponentPropsWithoutRef, forwardRef, useEffect, useRef, useState } from "react";

export const Navbar = forwardRef<
  HTMLElement,
  ComponentPropsWithoutRef<"header"> & {
    shouldHideOnScroll?: boolean;
    /** 内側の nav に付けるクラス。中身の幅を本文と揃えるときに使う */
    contentClassName?: string;
  }
>(({ className, contentClassName, shouldHideOnScroll, children, ...restProps }, ref) => {
  const [isHidden, setIsHidden] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // 下にスクロールしたら隠し、上に戻したら出す
  useEffect(() => {
    if (!shouldHideOnScroll) return;

    let prevScrollY = 0;
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (!navRef.current || currentScrollY === prevScrollY) return;

      const isScrollingDown = currentScrollY > prevScrollY;
      setIsHidden(isScrollingDown && currentScrollY > navRef.current.offsetHeight);
      prevScrollY = currentScrollY;
    };

    // 途中までスクロールした状態で開いたときのため、最初にも一度確かめる
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [shouldHideOnScroll]);

  return (
    <header
      ref={ref}
      className={cn(
        `sticky top-0 z-40 flex h-auto w-full items-center justify-center bg-background/70 backdrop-blur-lg backdrop-saturate-150 data-[menu-open=true]:border-none`,
        shouldHideOnScroll && "transition-transform duration-300 motion-reduce:transition-none",
        // 出るときは初めを速く、隠れるときは終わりを速くする
        shouldHideOnScroll &&
          (isHidden
            ? "-translate-y-full ease-[cubic-bezier(0.4,0,1,1)]"
            : "ease-[cubic-bezier(0.4,0,0.2,1)]"),
        className,
      )}
      {...restProps}
    >
      <nav
        ref={navRef}
        className={cn(
          "relative z-40 flex h-16 w-full flex-row flex-nowrap items-center justify-between gap-4 px-6",
          contentClassName,
        )}
      >
        {children}
      </nav>
    </header>
  );
});
Navbar.displayName = "Navbar";

export const NavbarBrand = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div">>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          `box-border flex grow basis-0 flex-row flex-nowrap items-center justify-start bg-transparent text-base whitespace-nowrap no-underline`,
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
NavbarBrand.displayName = "NavbarBrand";

export function NavbarContent({
  className,
  as = "div",
  justify,
  children,
  ...props
}: {
  className?: string;
  as?: "div" | "ul";
  justify?: "start" | "center" | "end";
  children?: React.ReactNode;
  [key: string]: unknown;
}) {
  const Component = as as "div";
  const classNameValue = cn(
    "flex h-full flex-row flex-nowrap items-center gap-4",
    justify === "start" &&
      `
        data-[justify=start]:grow data-[justify=start]:basis-0
        data-[justify=start]:justify-start
      `,
    justify === "center" &&
      `
        data-[justify=center]:grow data-[justify=center]:basis-0
        data-[justify=center]:justify-center
      `,
    justify === "end" &&
      `
        data-[justify=end]:grow data-[justify=end]:basis-0
        data-[justify=end]:justify-end
      `,
    className,
  );

  return (
    <Component
      className={classNameValue}
      data-justify={justify}
      {...(props as Record<string, unknown>)}
    >
      {children}
    </Component>
  );
}

export const NavbarItem = forwardRef<HTMLLIElement, ComponentPropsWithoutRef<"li">>(
  ({ className, children, ...props }, ref) => {
    return (
      <li
        ref={ref}
        className={cn(
          `box-border list-none text-base whitespace-nowrap data-[active=true]:font-semibold`,
          className,
        )}
        {...props}
      >
        {children}
      </li>
    );
  },
);
NavbarItem.displayName = "NavbarItem";
