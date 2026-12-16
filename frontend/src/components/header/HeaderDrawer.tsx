'use client';

import { Box, Drawer } from '@mui/material';
import { mainTheme } from '@/themes/theme';
import { TransitionEvent } from 'react';

const APP_BAR_HEIGHT = 48;

interface HeaderDrawerProps {
    children: React.ReactNode;
    isDesktop: boolean;
    isOpen: boolean;
    onClose: () => void;
    onTransitionEnd: () => void;
}

export default function HeaderDrawer({
    children, isDesktop, isOpen, onClose, onTransitionEnd,
}: HeaderDrawerProps) {
    const drawerWidth = isDesktop
        ? mainTheme.layout.drawer.width.desktop
        : mainTheme.layout.drawer.width.mobile;

    // mobile view
    if (!isDesktop) {
        return (
            <Drawer
                variant="temporary"
                open={isOpen}
                onClose={onClose}
                ModalProps={{ keepMounted: true }}
                slotProps={{
                    paper: {
                        onTransitionEnd: (e: TransitionEvent) => {
                            if (e.propertyName === 'transform') onTransitionEnd();
                        },
                        sx: {
                            width: drawerWidth,
                            boxSizing: 'border-box',
                            top: `${APP_BAR_HEIGHT}px`,
                            height: `calc(100% - ${APP_BAR_HEIGHT}px)`,
                        },
                    },
                    backdrop: {
                        sx: { top: `${APP_BAR_HEIGHT}px` },
                    },
                }}
            >
                {children}
            </Drawer>
        );
    }

    // desktop
    return (
        <Box
            sx={{
                width: isOpen ? drawerWidth : 0,
                flexShrink: 0,
                overflow: 'hidden',
                bgcolor: 'background.paper',
                borderRight: '1px solid',
                borderColor: 'divider',
                transition: mainTheme.transitions.create('width', {
                    easing: mainTheme.transitions.easing.sharp,
                    duration: mainTheme.transitions.duration.leavingScreen,
                }),
            }}
            onTransitionEnd={onTransitionEnd}
        >
            <Box
                sx={{
                    width: drawerWidth,
                    // height: '100%',
                    // overflowY: 'auto',
                    whiteSpace: 'nowrap',
                    boxSizing: 'border-box',
                    borderRight: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                }}
            >
                {children}
            </Box>
        </Box>
    );
}