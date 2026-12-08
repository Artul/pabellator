export class PaBellatorActor extends Actor {
  async grantMovement(amount = null) {
    const add = amount ?? this.system.movement.speed;
    const current = this.system.movement.granted || 0;
    await this.update({ "system.movement.granted": current + add });
  }
}