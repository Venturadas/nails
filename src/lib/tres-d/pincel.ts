/**
 * PINCEL DE ESMALTE
 * Tampa, haste e cerdas. A origem do grupo é a ponta das cerdas, então basta
 * mover o grupo até o ponto da unha para ele "encostar".
 */
import {
  CapsuleGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, Vector2,
} from 'three';

export function criarPincel() {
  const grupo = new Group();
  const cerdas = new MeshPhysicalMaterial({ roughness: 0.2, clearcoat: 1 });
  const tampa = new MeshPhysicalMaterial({ color: '#3A0A18', roughness: 0.25, clearcoat: 1 });
  const metal = new MeshPhysicalMaterial({ color: '#D9E5EC', metalness: 1, roughness: 0.2 });

  // Cerdas achatadas, como as de um pincel de esmalte de verdade.
  const ponta = new Mesh(new CapsuleGeometry(0.1, 0.24, 6, 16), cerdas);
  ponta.scale.z = 0.45;
  ponta.position.y = 0.2;

  const haste = new Mesh(new CylinderGeometry(0.035, 0.05, 0.42, 16), metal);
  haste.position.y = 0.58;

  // O perfil girado em torno do eixo forma a tampa com gargalo e topo redondo.
  const perfil = [
    [0, 0.76], [0.17, 0.76], [0.19, 0.79], [0.185, 1.1], [0.15, 1.9], [0.12, 2.12], [0.06, 2.2], [0, 2.21],
  ].map(([x, y]) => new Vector2(x, y));
  grupo.add(ponta, haste, new Mesh(new LatheGeometry(perfil, 40), tampa));

  // Cabo para cima e à direita: assim ele não cobre a letra que está sendo pintada.
  grupo.rotation.set(0.55, 0, -0.85);
  grupo.scale.setScalar(0.78);

  return { grupo, trocarCor: (cor: string) => cerdas.color.set(cor) };
}
