const enterOverhead = 58;
const exitOverhead = 48;
const fadeSeconds = 0.42;

const roleText = object => [object.name, object.userData.role, object.userData.category,
  object.userData.type, object.userData.ifcType].filter(v => typeof v === 'string').join(' ');
const isLamp = object => object.isLight || /chandelier|pendant|lightfixture|吊灯|吊燈|艺术灯|顶灯/i.test(roleText(object));

export function importedCeilings(root) {
  const targets = [];
  function visit(object) {
    if (isLamp(object)) return;
    if (object.userData.isCeiling === true || /ceiling|soffit|天花|吊顶|吊頂/i.test(roleText(object))) {
      targets.push(object);
      return;
    }
    object.children.forEach(visit);
  }
  visit(root);
  return targets;
}

// Bind once per model. Share clones within the ceiling, so even a material also
// used on walls or lamps can be faded without changing those other objects.
export function createCeilingVisibility(onShadowChange = () => {}) {
  const meshRecords = [];
  const materials = new Map();
  let roots = [], overhead = false, progress = 1, opacity = 1, elevation = 0;

  function applyOpacity(value) {
    const solid = value === 1;
    const show = value > 0;
    for (const [source, local] of materials) {
      local.opacity = source.opacity * value;
      local.visible = source.visible && show;
      const transparent = solid ? source.transparent : true;
      if (local.transparent !== transparent) {
        local.transparent = transparent;
        local.needsUpdate = true;
      }
      local.depthWrite = solid && source.depthWrite;
    }
    let shadowsChanged = false;
    for (const entry of meshRecords) {
      // An imported ceiling mesh can also be the transform parent of a pendant.
      // Its material can disappear while the child keeps its world transform.
      entry.mesh.visible = entry.visible && (show || entry.mesh.children.length > 0);
      const casts = entry.castShadow && solid;
      if (entry.mesh.castShadow !== casts) {
        entry.mesh.castShadow = casts;
        shadowsChanged = true;
      }
    }
    if (shadowsChanged) onShadowChange();
    opacity = value;
  }

  function release() {
    for (const entry of meshRecords) {
      entry.mesh.material = entry.material;
      entry.mesh.visible = entry.visible;
      entry.mesh.castShadow = entry.castShadow;
    }
    for (const material of materials.values()) material.dispose();
    meshRecords.length = 0;
    materials.clear();
    roots = [];
    onShadowChange();
  }

  function bind(targets) {
    release();
    roots = [...new Set(targets)];
    const visited = new Set();
    function localMaterial(source) {
      if (!materials.has(source)) materials.set(source, source.clone());
      return materials.get(source);
    }
    function visit(mesh) {
      if (visited.has(mesh) || isLamp(mesh)) return;
      visited.add(mesh);
      if (mesh.isMesh) {
        const material = mesh.material;
        meshRecords.push({mesh, material, visible:mesh.visible, castShadow:mesh.castShadow});
        mesh.material = Array.isArray(material) ? material.map(localMaterial) : localMaterial(material);
      }
      mesh.children.forEach(visit);
    }
    roots.forEach(visit);
    applyOpacity(opacity);
  }

  // Elevation is the viewing ray's angle above the horizontal floor plane.
  // Separate thresholds keep tiny orbit/pan fluctuations at the boundary quiet.
  function update(degrees, dt, reducedMotion = false) {
    elevation = degrees;
    if (degrees >= enterOverhead) overhead = true;
    else if (degrees <= exitOverhead) overhead = false;
    const target = overhead ? 0 : 1;
    if (target === progress) return;
    const step = Math.max(0,dt) / fadeSeconds;
    progress = reducedMotion ? target : target === 1 ? Math.min(1,progress+step) : Math.max(0,progress-step);
    applyOpacity(progress*progress*(3-2*progress));
  }

  function snapshot() {
    return {active:opacity>0 && opacity<1, overhead, opacity, elevation, enterOverhead, exitOverhead,
      targets:roots.map(object=>({id:object.uuid,name:object.name,visible:object.visible && opacity>0})),
      meshCount:meshRecords.length};
  }
  return {bind,release,update,snapshot};
}
