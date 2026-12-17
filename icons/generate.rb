#!/usr/bin/env ruby
# Writes the favicons of the apps: `<app>.svg` for the real site and `<app>-dev.svg` for test deployments (grey, so that the tabs can be told apart).
# The PNGs next to them (180 px, for the home screen and as a fallback of browsers without SVG icons) are made of the SVGs: see README.md.
require "fileutils"

COLORS = { "" => "#94b539", "-dev" => "#6b7280" }.freeze # the green of the town's logo; grey for test deployments

GLYPHS = {
  "photos" => <<~G,
    <polygon points="12,70 34,28 50,54 60,40 76,70" fill="#fff"/>
    <circle cx="62" cy="24" r="8" fill="#fff"/>
  G
  "calendar" => <<~G,
    <rect x="16" y="26" width="56" height="46" rx="8" fill="none" stroke="#fff" stroke-width="7"/>
    <line x1="16" y1="42" x2="72" y2="42" stroke="#fff" stroke-width="7"/>
    <line x1="30" y1="14" x2="30" y2="30" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <line x1="58" y1="14" x2="58" y2="30" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <rect x="28" y="52" width="14" height="12" rx="2" fill="#fff"/>
  G
  "news" => <<~G,
    <rect x="16" y="18" width="26" height="26" rx="3" fill="#fff"/>
    <rect x="50" y="18" width="22" height="7" rx="3.5" fill="#fff"/>
    <rect x="50" y="32" width="22" height="7" rx="3.5" fill="#fff"/>
    <rect x="16" y="54" width="56" height="7" rx="3.5" fill="#fff"/>
    <rect x="16" y="67" width="38" height="7" rx="3.5" fill="#fff"/>
  G
  "me" => <<~G,
    <circle cx="44" cy="28" r="15" fill="#fff"/>
    <path d="M14 76 a30 30 0 0 1 60 0 z" fill="#fff"/>
  G
}.freeze

dir = __dir__
GLYPHS.each do |app, glyph|
  COLORS.each do |suffix, color|
    svg = %(<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88"><rect width="88" height="88" rx="20" fill="#{color}"/>\n#{glyph.lines.map { |l| "  #{l}" }.join}</svg>\n)
    File.write(File.join(dir, "#{app}#{suffix}.svg"), svg)
  end
end
puts "icons written to #{dir}"
