'use client'

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from './Mobile.module.css';
import { Menu, X, ChevronDown } from 'lucide-react';
import { HeaderButtons, itemHrefs, linkTargetProps, type NavButton, type NavItem } from './Header';
import CartIcon from '@/components/Shop/CartIcon';
import AccountIcon from '@/components/Shop/AccountIcon';
import { ACCOUNTS_ENABLED } from '@/lib/features';
import { isShopHref } from '@/lib/shop/visibility';

import { Accordion, AccordionItem as Item } from '@szhsin/react-accordion';
import { usePathname } from 'next/navigation';

const DEFAULT_NAV_ITEMS: NavItem[] = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
]

interface AccordionItemProps {
    header: string;
    active: boolean;
    children: React.ReactNode;
}

/** A menu entry with sub-links: tapping it opens the sub-links below it. */
const AccordionItem: React.FC<AccordionItemProps> = ({ header, active, children }) => (
    <Item
        header={
            <>
                <span className={active ? styles.active : undefined}>{header}</span>
                <ChevronDown size={24} className={`${active ? styles.active : ''} ${styles.chevron}`} />
            </>
        }
        className={styles.item}
        buttonProps={{
            className: ({ isEnter }) =>
                `${styles.itemBtn} ${isEnter && styles.itemBtnExpanded}`
        }}
        contentProps={{ className: ({ isEnter }) => `${styles.itemContent} ${isEnter && styles.listExpanded}` }}
        panelProps={{ className: styles.itemPanel }}
    >
        {children}
    </Item>
);

export const MobileNavbar = ({
    logo,
    navItems,
    buttons = [],
    isAuthed = false,
    shopEnabled = false,
}: {
    logo?: string
    navItems?: NavItem[]
    buttons?: NavButton[]
    isAuthed?: boolean
    shopEnabled?: boolean
} = {}) => {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const items = (navItems && navItems.length > 0 ? navItems : DEFAULT_NAV_ITEMS)
        .filter((item) => shopEnabled || !isShopHref(item.href))
    const logoSrc = logo ?? '/lshc.png'

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- closes menu on route change to prevent stale UI
        setIsOpen(false);
    }, [pathname])

    const headerRef = useRef<HTMLElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (isOpen) {
            document.documentElement.style.overflowY = 'hidden';
        }
        else {
            document.documentElement.style.removeProperty('overflow-y');
        }
    }, [isOpen])

    // While the menu is open: move focus into it, keep Tab inside the header,
    // and close on Escape, handing focus back to the toggle.
    useEffect(() => {
        if (!isOpen) return;
        const header = headerRef.current;
        if (!header) return;
        const focusables = () =>
            Array.from(header.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
                .filter((el) => el.offsetParent !== null);

        const first = header.querySelector<HTMLElement>('nav a[href], nav button');
        first?.focus();

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
                toggleRef.current?.focus();
                return;
            }
            if (e.key !== 'Tab') return;
            const items = focusables();
            if (items.length === 0) return;
            const firstItem = items[0];
            const lastItem = items[items.length - 1];
            if (e.shiftKey && document.activeElement === firstItem) {
                e.preventDefault();
                lastItem.focus();
            } else if (!e.shiftKey && document.activeElement === lastItem) {
                e.preventDefault();
                firstItem.focus();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [isOpen])

    return (
        <>
            <header ref={headerRef} className={`${styles.nav__wrapper} ${isOpen && styles.nav__bg}`}>
                <div className={styles.navbar}>

                    <div className={styles.nav__top}>
                        <div className={styles.nav__brand}>
                            <Link href={'/'} onClick={() => setIsOpen(false)}><Image src={logoSrc} alt="LSHC Logo" width={52} height={52} unoptimized /></Link>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: '#fff' }}>
                            {ACCOUNTS_ENABLED ? <AccountIcon isAuthed={isAuthed} /> : null}
                            {shopEnabled ? <CartIcon /> : null}
                            <button
                                ref={toggleRef}
                                type="button"
                                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                                aria-expanded={isOpen}
                                aria-controls="mobile-menu"
                                onClick={() => setIsOpen(!isOpen)}
                                className={styles.menuToggle}
                            >
                                {isOpen ? <X color='white' size={28} /> : <Menu color='white' size={28} />}
                            </button>
                        </div>
                    </div>

                    <nav id="mobile-menu" aria-label="Main" className={`${styles.nav__menu} ${styles.accordion} ${isOpen && styles.nav__open}`}>
                        {
                            isOpen && (
                                <Accordion transition transitionTimeout={250}>
                                    {items.map((item) => {
                                        if (item.mega) {
                                            // The section's own page first, unless a column already links to it.
                                            const hrefs = itemHrefs(item)
                                            const hasOwn = hrefs.slice(1).includes(item.href)
                                            const groups = [
                                                ...(hasOwn ? [] : [{ heading: undefined, links: [{ ...item, label: 'Overview' }] }]),
                                                ...item.mega.columns,
                                            ]
                                            return (
                                                <AccordionItem
                                                    key={item.label}
                                                    header={item.label}
                                                    active={hrefs.includes(pathname)}
                                                >
                                                    {groups.map((group, i) => (
                                                        <div key={group.heading ?? i} className={styles.group}>
                                                            {group.heading ? <p className={styles.groupHeading}>{group.heading}</p> : null}
                                                            <ul className={styles.mobile__dropdown}>
                                                                {group.links.map((d) => (
                                                                    <li key={d.href + d.label}>
                                                                        <Link
                                                                            className={pathname === d.href ? styles.active : undefined}
                                                                            href={d.href}
                                                                            onClick={() => setIsOpen(false)}
                                                                            {...linkTargetProps(d.newTab)}
                                                                        >
                                                                            {d.label}
                                                                        </Link>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    ))}
                                                </AccordionItem>
                                            )
                                        }
                                        return (
                                            <Link
                                                key={item.label}
                                                className={pathname === item.href ? `${styles.navItemLink} ${styles.active} w-full` : `${styles.navItemLink} w-full`}
                                                href={item.href}
                                                onClick={() => setIsOpen(false)}
                                                {...linkTargetProps(item.newTab)}
                                            >
                                                <p>{item.label}</p>
                                            </Link>
                                        )
                                    })}
                                    {ACCOUNTS_ENABLED ? (
                                        <Link
                                            className={`${styles.navItemLink} w-full`}
                                            href={isAuthed ? '/account' : '/login'}
                                            onClick={() => setIsOpen(false)}
                                        >
                                            <p>{isAuthed ? 'My account' : 'Sign in'}</p>
                                        </Link>
                                    ) : null}
                                    <HeaderButtons buttons={buttons} className={styles.mobileButtons} onClick={() => setIsOpen(false)} />
                                </Accordion>
                            )
                        }
                    </nav>
                </div>
            </header>
        </>
    )
}
