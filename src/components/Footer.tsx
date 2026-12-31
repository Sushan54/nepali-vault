interface FooterProps {
  onOpenCommunity: () => void;
  onOpenShare: () => void;
}

export function Footer({ onOpenCommunity, onOpenShare }: FooterProps) {
  return (
    <footer className="bg-[#1C1917] text-[#E7DFD2] py-14">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#FAF8F4]/12">
          <div className="md:col-span-5">
            <p className="font-serif text-2xl font-medium text-[#FAF8F4]">
              Nepal Cultural Vault
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#A8A29E] max-w-sm">
              A digital heritage archive documenting Nepal’s temples, stupas, royal squares, living festivals, and traditional crafts for travelers, researchers, and local communities.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-medium tracking-wider text-[#D6CEBE] mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A8A29E]">
              <li>
                <a href="#heritage" className="hover:text-[#FAF8F4] transition-colors">
                  Heritage Catalogue
                </a>
              </li>
              <li>
                <a href="#map" className="hover:text-[#FAF8F4] transition-colors">
                  Interactive Map
                </a>
              </li>
              <li>
                <a href="#packages" className="hover:text-[#FAF8F4] transition-colors">
                  Itineraries &amp; Planner
                </a>
              </li>
              <li>
                <a href="#media" className="hover:text-[#FAF8F4] transition-colors">
                  Community Archive
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-xs font-medium tracking-wider text-[#D6CEBE] mb-4">
              Contribute
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A8A29E]">
              <li>
                <button
                  type="button"
                  onClick={onOpenShare}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer"
                >
                  Share Cultural Media
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCommunity}
                  className="hover:text-[#FAF8F4] transition-colors cursor-pointer"
                >
                  Join as Member or Volunteer Guide
                </button>
              </li>
              <li className="pt-1 text-xs leading-relaxed text-[#78716C]">
                Community profiles, media drafts, and booking inquiries are persisted locally in your browser.
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#78716C]">
          <p>&copy; {new Date().getFullYear()} Nepal Cultural Vault (coderz47). All rights reserved.</p>
          <p>Kathmandu Valley · Lumbini · Gandaki</p>
        </div>
      </div>
    </footer>
  );
}
