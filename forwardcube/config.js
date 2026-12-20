// Config de "Forward Cube" (gestión documental de Forward Cube SL).
// Comparte proyecto de Supabase con el resto de apps del hosting; sus
// tablas usan el prefijo "forwardcube_" y su bucket es "forwardcube-docs".
//
// La anon key es pública por diseño. Aquí NO da acceso a nada: la tabla
// y el bucket solo responden a la sesión del dueño (ver README.md).
window.FORWARDCUBE_CONFIG = {
  url: "https://dzlhsdpgyxnjwudmrnul.supabase.co",
  anonKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR6bGhzZHBneXhuand1ZG1ybnVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk0MzEzMjgsImV4cCI6MjEwNTAwNzMyOH0.B572twWEEJjnNr1SZDrUCHBG9VgIEo9RXyZXyszjhrM",
  tablePrefix: "forwardcube_",
  bucket: "forwardcube-docs",
  // El usuario escribe solo "admin"; se completa con este dominio.
  loginDomain: "forwardcube.invalid",
};
