import { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Loader2, Users, ChevronDown, ChevronUp, Award, Calendar } from 'lucide-react';

export default function ResumenGimnastas() {
  const { user } = useAuth();
  const isAdmin = user?.Rol === 'Admin';
  const { gimnastas, grupos, loading } = useData();
  
  const [grupoExpandido, setGrupoExpandido] = useState(null);

  // ✅ Filtrar grupos según rol
  const gruposFiltrados = useMemo(() => {
    if (isAdmin) {
      return grupos;
    } else {
      return grupos.filter(g => 
        String(g['Profesor(es)']).split(',').map(s => s.trim()).includes(user.Usuario)
      );
    }
  }, [grupos, user, isAdmin]);

  // ✅ Agrupar gimnastas por grupo (solo activos)
  const gimnastasPorGrupo = useMemo(() => {
    const mapa = {};
    
    gruposFiltrados.forEach(grupo => {
      const idGrupo = String(grupo.IdGrupo);
      const gimnastasDelGrupo = gimnastas.filter(g => 
        String(g.Grupo) === idGrupo && g.Status === 'Activo'
      );
      
      mapa[idGrupo] = {
        grupo,
        gimnastas: gimnastasDelGrupo.sort((a, b) => {
          // Ordenar por categoría y luego por nombre
          if (a.Categoria !== b.Categoria) return a.Categoria.localeCompare(b.Categoria);
          return a['Nombre y Apellido'].localeCompare(b['Nombre y Apellido']);
        })
      };
    });
    
    return mapa;
  }, [gruposFiltrados, gimnastas]);

  const toggleGrupo = (idGrupo) => {
    setGrupoExpandido(prev => prev === idGrupo ? null : idGrupo);
  };

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-gold animate-spin" /></div>;
  }

  const totalGrupos = gruposFiltrados.length;
  const totalGimnastas = Object.values(gimnastasPorGrupo).reduce((acc, { gimnastas }) => acc + gimnastas.length, 0);

  return (
    <div className="space-y-4 pb-4">
      <div>
        <h2 className="text-3xl font-bold text-gold">Resumen Gimnastas</h2>
        <p className="text-sm text-gray-500">
          {totalGrupos} grupos · {totalGimnastas} gimnastas activos
        </p>
      </div>

      <div className="space-y-3">
        {gruposFiltrados.map(grupo => {
          const idGrupo = String(grupo.IdGrupo);
          const { gimnastas: listaGimnastas } = gimnastasPorGrupo[idGrupo] || { gimnastas: [] };
          const estaExpandido = grupoExpandido === idGrupo;
          const todosProfes = (grupo['Profesor(es)'] || '').split(',').map(p => p.trim()).filter(Boolean);
          
          return (
            <div key={idGrupo} className="bg-darkCard border border-gray-800 rounded-xl overflow-hidden">
              {/* Header del grupo (siempre visible) */}
              <button
                onClick={() => toggleGrupo(idGrupo)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gold/5 transition"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-[10px] text-gray-500 font-mono">#{grupo.IdGrupo}</span>
                    {grupo.Federado === 'Si' && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-gold/20 text-gold text-[10px] font-bold border border-gold/30">
                        <Award className="w-2.5 h-2.5" /> FEDERADO
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-base text-white leading-tight">
                    {grupo['Nombre Grupo']}
                  </div>
                  {todosProfes.length > 0 && (
                    <div className="text-xs text-gray-400 mt-1">
                      👨‍🏫 {todosProfes.join(', ')}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                  {/* Contador de gimnastas */}
                  <div className="flex items-center gap-1.5 bg-darkBg px-3 py-1.5 rounded-lg">
                    <Users className="w-4 h-4 text-gold" />
                    <span className="text-base font-bold text-gold">{listaGimnastas.length}</span>
                  </div>
                  
                  {/* Icono expandir/colapsar */}
                  {estaExpandido ? (
                    <ChevronUp className="w-5 h-5 text-gold" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gold" />
                  )}
                </div>
              </button>

              {/* Lista de gimnastas (expandible) */}
              {estaExpandido && (
                <div className="border-t border-gray-800 bg-darkBg/30">
                  {listaGimnastas.length === 0 ? (
                    <div className="text-center text-gray-500 py-6 text-sm">
                      No hay gimnastas activas en este grupo
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-800">
                      {listaGimnastas.map(g => (
                        <div key={g['Submission ID']} className="p-3 hover:bg-darkBg/50 transition">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sm text-white">
                                {g['Nombre y Apellido']}
                              </div>
                              <div className="text-xs text-gray-400 mt-0.5">
                                {g.Categoria} · {g.Nivel}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gold flex-shrink-0">
                              <Calendar className="w-3.5 h-3.5" />
                              <span className="font-semibold">{g['Edad que cumple este año']} años</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {gruposFiltrados.length === 0 && (
          <div className="text-center text-gray-500 py-8 text-sm">
            No tienes grupos asignados
          </div>
        )}
      </div>
    </div>
  );
}