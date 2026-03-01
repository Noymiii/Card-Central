import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function GET() {
    // Block in production — this route is for local development only
    if (process.env.NODE_ENV === 'production') {
        return NextResponse.json({ error: 'Not available in production.' }, { status: 404 })
    }

    // We bypass SSR Cookies entirely to just run a quick server-side insert script
    const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Verify the user is an admin before allowing seeds (for safety)
    // But for the MVP MVP local testing, we might just allow it if the DB is empty.
    // Checking if products exist first:
    const { count } = await supabaseAdmin
        .from('products')
        .select('*', { count: 'exact', head: true })

    if (count && count > 0) {
        return NextResponse.json({ message: 'Database already seeded!' })
    }

    const dummyProducts = [
        {
            name: "Manga Rare Shanks (OP09)",
            description: "One Piece Card Game OP09 Alternative Art",
            price: 45000,
            stock: 1,
            category: "onepiece",
            condition: "NM",
            rarity: "Alternative Art",
            language: "Japanese",
            image_url: "/onepiece.jpg"
        },
        {
            name: "Charizard Base Set (Unlimited)",
            description: "Vintage Pokemon Base Set Holo",
            price: 15500,
            stock: 1,
            category: "pokemon",
            condition: "LP",
            rarity: "Holo Rare",
            language: "English",
            image_url: "/pokemon.jpg"
        },
        {
            name: "Luka Doncic Prizm Rookie #280",
            description: "2018-19 Panini Prizm Basketball Base Rookie",
            price: 12000,
            stock: 1,
            category: "nba",
            condition: "NM",
            rarity: "Base",
            language: "English",
            image_url: "/nba.jpg"
        },
        {
            name: "Zoro (OP01) Super Rare",
            description: "Super Rare Zoro Character Card",
            price: 950,
            stock: 0, // Deliberately testing the Out Of Stock feature
            category: "onepiece",
            condition: "NM",
            rarity: "Super Rare",
            language: "English",
            image_url: "/onepiece.jpg"
        },
        {
            name: "151 Pokemon Booster Box",
            description: "Sealed Japanese 151 Booster Box (Shrink)",
            price: 3500,
            stock: 5,
            category: "pokemon",
            condition: "Sealed",
            rarity: null,
            language: "Japanese",
            image_url: "/pokemon.jpg"
        }
    ]

    const { error } = await supabaseAdmin.from('products').insert(dummyProducts)

    if (error) {
        console.error("Supabase Seed Error:", error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: 'Database successfully seeded with dummy products!' })
}
