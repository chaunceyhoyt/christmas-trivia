/* Supabase project used for the live game connection (Realtime broadcast only; no tables are used).
   This is the public "anon" key, which is meant to live in browser code. */
window.TRIVIA_CONFIG = {
  supabaseUrl: "https://jxmekwjkfwigbrdjqruq.supabase.co",
  supabaseKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4bWVrd2prZndpZ2JyZGpxcnVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4NjQ2NTgsImV4cCI6MjExMzQ0MDY1OH0.6BaFxG6H3jhPhacGbNHLoy5KLOiH7VSFBrnSCBjZRhk",
  /* GIPHY key for the GIF Wrapped round. Get a free one at https://developers.giphy.com/dashboard/
     (Create an App → API). Paste it between the quotes. Leave it empty and the GIF round stays greyed out. */
  /* Google Cast app ID (8 letters and digits) from https://cast.google.com/publish. Empty = no Cast button. */
  castAppId: "4F4A492E",
  giphyKey: "vL6b8xI6n7MJbXTEvHDt90crXvlczFoE"
};
