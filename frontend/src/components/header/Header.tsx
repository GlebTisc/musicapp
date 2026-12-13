"use client";

import {
    AppBar, IconButton, Toolbar, Typography, List,
    ListItemButton, ListItemIcon, ListItemText, Box, useMediaQuery
} from "@mui/material";
import HeaderDrawer from "./HeaderDrawer";
import SearchBar from "./SearchBar";
import ProfileButton from "./ProfileButton";
import { mainTheme } from "@/themes/theme";
import { HomeFilled, Menu, SvgIconComponent } from "@mui/icons-material";
import Link from "next/link";
import { Suspense, useState } from "react";

const sideMenuItems: SideMenuItem[] = [
    {
        label: "Home",
        href: "/",
        icon: HomeFilled
    }
];

interface SideMenuItem {
    label: string,
    href: string,
    icon: SvgIconComponent | undefined
}

export default function Header({ children }: { children: React.ReactNode }) {
    const [mobileOpen, setMobileOpen] = useState<boolean>(false);
    const [desktopOpen, setDesktopOpen] = useState<boolean>(true);
    const [isDrawerClosing, setIsDrawerClosing] = useState<boolean>(false);

    const isDesktop = useMediaQuery(mainTheme.breakpoints.up('md'));

    const isDrawerOpen = isDesktop ? desktopOpen : mobileOpen;

    const toggleDrawer = () => {
        if (isDesktop) {
            if (!isDrawerClosing) {
                setDesktopOpen(prev => !prev);
                setIsDrawerClosing(true);
            }
        } else {
            setMobileOpen(prev => !prev);
        }
    };

    const onTransitionEnd = () => {
        setIsDrawerClosing(false);
    };

    return (<Box sx={{ display: "flex", flexDirection: "column", minHeight: '100vh' }}>
        <AppBar position="fixed" sx={{ boxShadow: "none" }}>
            <Toolbar variant="dense" sx={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
                <Box component="div" sx={{
                    minWidth: "200px",
                    display: "flex",
                    alignItems: "center"
                }}>
                    <IconButton
                        size="large"
                        edge="start"
                        color="inherit"
                        onClick={toggleDrawer}
                    >
                        <Menu />
                    </IconButton>
                    <Typography
                        variant="h6"
                        component="div"
                        sx={{
                            color: "secondary.main"
                        }}
                    >
                        CloudMusic
                    </Typography>
                </Box>
                <Suspense fallback={<Box sx={{ width: { xs: '100%', md: '400px' } }} />}>
                    <SearchBar />
                </Suspense>
                <ProfileButton />
            </Toolbar>
        </AppBar>
        <Toolbar variant="dense" />
        <Box sx={{ display: "flex", flexGrow: 1 }}>
            <HeaderDrawer
                isDesktop={isDesktop}
                isOpen={isDrawerOpen}
                onClose={() => {
                    if (isDesktop) {
                        setDesktopOpen(false);
                        setIsDrawerClosing(true);
                    } else {
                        setMobileOpen(false);
                    }
                }}
                onTransitionEnd={onTransitionEnd}
            >
                <List>
                    {
                        sideMenuItems.map((item: SideMenuItem) => (
                            <ListItemButton key={item.label} LinkComponent={Link} href={item.href}>
                                {item.icon && <ListItemIcon> <item.icon /> </ListItemIcon>}
                                <ListItemText primary={item.label} />
                            </ListItemButton>
                        ))
                    }
                </List>
            </HeaderDrawer>
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    flexGrow: 1,
                    flexShrink: 1,
                    flexBasis: 0,
                    minWidth: 0,
                    overflow: "hidden",
                    containerType: "inline-size",
                }}
            >
                {children}
            </Box>
        </Box>
    </Box>
    );
}