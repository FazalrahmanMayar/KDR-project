/**
 * Soft Delete Helper
 * Provides utility functions for soft delete operations
 */

const softDeleteHelper = {
  /**
   * Soft delete a document
   * @param {Model} Model - Mongoose model
   * @param {string} id - Document ID
   * @returns {Object} - Updated document
   */
  async softDelete(Model, id) {
    const doc = await Model.findById(id);
    if (!doc) {
      return null;
    }
    
    doc.isDeleted = true;
    doc.deletedAt = new Date();
    await doc.save();
    return doc;
  },

  /**
   * Restore a soft deleted document
   * @param {Model} Model - Mongoose model
   * @param {string} id - Document ID
   * @returns {Object} - Restored document
   */
  async restore(Model, id) {
    const doc = await Model.findOne({ _id: id, isDeleted: true });
    if (!doc) {
      return null;
    }
    
    doc.isDeleted = false;
    doc.deletedAt = null;
    await doc.save();
    return doc;
  },

  /**
   * Permanently delete a document (admin only)
   * @param {Model} Model - Mongoose model
   * @param {string} id - Document ID
   * @returns {boolean} - Success status
   */
  async permanentDelete(Model, id) {
    const result = await Model.findByIdAndDelete(id);
    return !!result;
  },

  /**
   * Get all deleted documents (including soft deleted)
   * @param {Model} Model - Mongoose model
   * @param {Object} query - Additional query options
   * @returns {Array} - Array of deleted documents
   */
  async getDeleted(Model, query = {}) {
    return Model.findDeleted(query);
  },

  /**
   * Check if document is deleted
   * @param {Object} doc - Mongoose document
   * @returns {boolean} - Is deleted
   */
  isDeleted(doc) {
    return doc.isDeleted === true;
  }
};

module.exports = softDeleteHelper;
