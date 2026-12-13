export const AdvancementRegistry = new Map();

export const RegisterAdvancement = (type, icon, Base) => class extends Base {
  static {
    this.type = type;
    this.icon = icon;
    AdvancementRegistry.set(type, this);
  }
};
