import type {Metadata} from "next";import "./globals.css";
export const metadata:Metadata={title:"GROWTail — Member Profile",description:"Satu profil, semua tautan komunitas Growtail."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body>{children}</body></html>;}
