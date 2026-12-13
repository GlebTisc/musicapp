"use client"

import { usePathname, useSearchParams } from "next/navigation";
import { Pagination as MuiPagination, PaginationItem, type PaginationProps } from "@mui/material";
import RouterLink from "./RouterLink";
import { Suspense } from "react";
import PaginationSkeleton from "./skeletons/PaginationSkeleton";

type CustomPaginationProps = PaginationProps & {
    count: number,
    page: number,
    search?: string
};

export default function Pagination({ count, page, ...props }: CustomPaginationProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const createPageURL = (page: number | string | null): string => {
        const params = new URLSearchParams(searchParams.toString());

        // if page = 1 (by default) - remove from params
        if (Number(page) === 1) params.delete('page');
        else params.set('page', String(page));

        const queryString = params.toString();
        return queryString ? `${pathname}?${queryString}` : pathname;
    }

    return (<MuiPagination
        count={count}
        page={page}
        renderItem={(item) => (
            <PaginationItem
                {...item}
                component={RouterLink}
                href={createPageURL(item.page)}
            />
        )}
        {...props}
    />);
}

export function PaginationWrapper(props: CustomPaginationProps) {
    return (
        <Suspense fallback={<PaginationSkeleton count={3} />}>
            <Pagination {...props} />
        </Suspense>
    );
}