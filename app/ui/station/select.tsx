'use client'

// Imports
import React, { useState } from 'react';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';

interface SelectProps<T> {
    items: T[];
    displayKey: keyof T;
    valueKey: keyof T;
}

export function SelectComponentSite<T>({ items, displayKey, valueKey }: SelectProps<T>) {

    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();

    function handleSearch(term: string) {
        const params = new URLSearchParams(searchParams);
        if (term) {
        params.set('site', term);
        } else {
        params.delete('site');
        }
        replace(`${pathname}?${params.toString()}`);
    };

    return (
        <select
            className="mt-1 block w-full p-2 rounded-lg"
            value={searchParams.get('site')?.toString()}
            defaultValue={""}
            onChange={(e) => handleSearch(e.target.value)}
        >
            <option value="" disabled hidden>{`Sélectionner un site...`}</option>
            {items.map((item) => {
            return (
                <option key={String(item[valueKey])} value={String(item[valueKey])}>
                    {String(item[displayKey])}
                </option>
            );
            })}
        </select>
    )
}

export function SelectComponentStation<T>({ items, displayKey, valueKey }: SelectProps<T>) {

    const searchParams = useSearchParams();
    const pathname = usePathname();
    const { replace } = useRouter();

    function handleSearch(term: string) {
        const params = new URLSearchParams(searchParams);
        if (term) {
        params.set('station', term);
        } else {
        params.delete('station');
        }
        replace(`${pathname}?${params.toString()}`);
    };

    return (
        <select
            className="mt-1 block w-full p-2 rounded-lg"
            value={searchParams.get('station')?.toString()}
            defaultValue={""}
            onChange={(e) => handleSearch(e.target.value)}
        >
            <option value="" disabled hidden>{`Sélectionner une station...`}</option>
            {items.map((item) => {
            return (
                <option key={String(item[valueKey])} value={String(item[valueKey])}>
                    {String(item[displayKey])}
                </option>
            );
            })}
        </select>
    )
}