'use client'
import { SessionProvider } from "next-auth/react"
import React from "react"

const SessionWrapter = ({children}: {children: React.ReactNode}) => {
    return (
        <SessionProvider>
            {children}
        </SessionProvider>
    )
}

export default SessionWrapter;