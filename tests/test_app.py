import json
import unittest
from pathlib import Path

from app import app


class FerroTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.root = Path(__file__).resolve().parents[1]
        self.examples = json.loads((self.root / 'database' / 'ejemplos.json').read_text(encoding='utf-8'))

    def test_home(self):
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('EL HARDWARE', response.get_data(as_text=True))

    def test_presentation_contains_all_collections_and_19_slides(self):
        response = self.client.get('/presentacion')
        self.assertEqual(response.status_code, 200)
        text = response.get_data(as_text=True)
        self.assertEqual(text.count('<section class="slide'), 19)
        for collection in self.examples:
            self.assertIn(f'<h2>{collection}</h2>', text)

    def test_presentation_uses_final_identity_and_roadmap(self):
        text = self.client.get('/presentacion').get_data(as_text=True)
        self.assertIn('Nombre definitivo: <strong>FERRO</strong>', text)
        self.assertIn('HOJA DE RUTA DE FERRO', text)
        self.assertIn('ROADMAP.md', text)
        self.assertNotIn('Nombres alternativos para elegir', text)
        self.assertNotIn('El nombre definitivo lo eliges', text)
        self.assertNotIn('FERRO es provisional', text)

    def test_roadmap_describes_pending_work_and_current_routes(self):
        text = (self.root / 'ROADMAP.md').read_text(encoding='utf-8')
        self.assertIn('**Nombre definitivo:** FERRO.', text)
        self.assertIn('### Fase 1', text)
        self.assertIn('### Fase 7', text)
        self.assertIn('`GET /` y `GET /presentacion`', text)

    def test_all_local_assets(self):
        for path in (self.root / 'static').rglob('*'):
            if path.is_file():
                response = self.client.get('/static/' + path.relative_to(self.root / 'static').as_posix())
                self.assertEqual(response.status_code, 200, str(path))
                response.close()

    def test_references(self):
        ids = {name: {doc['_id']['$oid'] for doc in docs} for name, docs in self.examples.items()}
        reference_fields = {
            'autor_id': 'usuarios', 'usuario_id': 'usuarios',
            'seguidor_id': 'usuarios', 'seguido_id': 'usuarios',
            'seccion_id': 'secciones', 'publicacion_id': 'publicaciones',
        }
        for documents in self.examples.values():
            for doc in documents:
                self.assertEqual(len(doc['_id']['$oid']), 24)
                for field, target in reference_fields.items():
                    if field in doc:
                        self.assertIn(doc[field]['$oid'], ids[target])
                for tag in doc.get('etiqueta_ids', []):
                    self.assertIn(tag['$oid'], ids['etiquetas'])

    def test_counts_match(self):
        for post in self.examples['publicaciones']:
            likes = [like for like in self.examples['likes'] if like['publicacion_id'] == post['_id']]
            comments = [comment for comment in self.examples['comentarios'] if comment['publicacion_id'] == post['_id'] and comment['estado'] == 'visible']
            self.assertEqual(post['likes_count'], len(likes))
            self.assertEqual(post['comentarios_count'], len(comments))

    def test_relation_pairs_are_unique(self):
        for collection, fields in [('likes', ('usuario_id','publicacion_id')), ('guardados', ('usuario_id','publicacion_id')), ('seguimientos', ('seguidor_id','seguido_id'))]:
            pairs = [tuple(doc[field]['$oid'] for field in fields) for doc in self.examples[collection]]
            self.assertEqual(len(pairs), len(set(pairs)))
            if collection == 'seguimientos':
                self.assertTrue(all(a != b for a, b in pairs))


if __name__ == '__main__':
    unittest.main()
