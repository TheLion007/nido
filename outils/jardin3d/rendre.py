"""Lance g.py dans Blender :  blender -b -P rendre.py -- fond|objets|glb <decor> [--petit]"""
import os, runpy, sys
args = sys.argv[sys.argv.index('--') + 1:]
ici = os.path.dirname(os.path.abspath(__file__))
sys.argv = [os.path.join(ici, 'g.py')] + args
runpy.run_path(sys.argv[0], run_name='__main__')

# Exemple (Windows) :
#   blender -b --factory-startup -P rendre.py -- fond ete
# Les images sortent dans ./sortie (ou dans NIDO_OUT) ; copie les fonds dans src/assets/decors/<decor>/.
